"""OWNER-side read-only Play catalog snapshots and single-operation review."""
import argparse
import getpass
import hashlib
import http.client
import json
from pathlib import Path
import re
import sys
import warnings

PACKAGES = {"stage": "pl.kcswh.arcadepoker.stage", "production": "pl.kcswh.arcadepoker"}
SKUS = ("supporter_bronze", "supporter_silver", "supporter_gold")
CATALOG = json.loads(Path(__file__).with_suffix(".json").read_text(encoding="utf-8"))
AVAILABILITY = ("AVAILABLE", "NO_LONGER_AVAILABLE", "AVAILABLE_IF_RELEASED", "AVAILABLE_FOR_OFFERS_ONLY")
EXCLUDED = {"DZ", "IR", "KR", "LY", "QA", "SY", "YE"}


def require(ok, code):
    if not ok:
        raise ValueError(code)


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def read_product(package, sku, token):
    # No redirect following, alternate origin, mutation, credential file or retry.
    require(package in PACKAGES.values() and sku in SKUS, "unknown_target")
    conn = http.client.HTTPSConnection("androidpublisher.googleapis.com", timeout=20)
    try:
        path = f"/androidpublisher/v3/applications/{package}/oneTimeProducts/{sku}"
        conn.request("GET", path, headers={"Authorization": "Bearer " + token})
        response = conn.getresponse()
        raw = response.read(1024 * 1024 + 1)
        require(len(raw) <= 1024 * 1024, "oversize")
        data = json.loads(raw)
        if response.status == 404 and data.get("error", {}).get("status") == "NOT_FOUND":
            return None
        require(response.status == 200, "read_failed")
        return data
    finally:
        conn.close()


def price_string(price):
    currency = price["currencyCode"]
    units = price.get("units", "0")
    nanos = price.get("nanos", 0)
    require(re.fullmatch("[A-Z]{3}", currency) and re.fullmatch("0|[1-9][0-9]{0,11}", units)
            and type(nanos) is int and 0 <= nanos < 10**9, "invalid_money")
    return f"{currency} {units}.{nanos:09d}"


def sanitize(product, package, sku):
    if product is None:
        return None
    require(product["packageName"] == package and product["productId"] == sku, "wrong_target")
    option, = product["purchaseOptions"]
    require(option["purchaseOptionId"] == "buy" and isinstance(option["buyOption"], dict)
            and option["state"] in ("DRAFT", "ACTIVE", "INACTIVE"), "unexpected_option")
    listings = {}
    for item in product["listings"]:
        locale = item["languageCode"]
        require(re.fullmatch("[a-z]{2,3}(-[A-Za-z0-9]{2,8})*", locale)
                and locale not in listings, "invalid_listing")
        copy = [item["title"], item["description"]]
        require(all(isinstance(value, str) and value.strip() for value in copy), "empty_listing")
        listings[locale] = digest(copy)
    regions = {}
    for item in option["regionalPricingAndAvailabilityConfigs"]:
        code = item["regionCode"]
        availability = item["availability"]
        require(re.fullmatch("[A-Z]{2}", code) and code not in regions and availability in AVAILABILITY,
                "unexpected_region")
        regions[code] = [availability, price_string(item["price"]) if "price" in item else None]
    require(listings and regions, "incomplete_product")
    # Bind other provider settings to the snapshot without printing them.
    extras = {k: v for k, v in product.items() if k not in ("listings", "purchaseOptions")}
    extras["option"] = {k: v for k, v in option.items()
                        if k not in ("regionalPricingAndAvailabilityConfigs", "state")}
    extras["listingExtras"] = {x["languageCode"]: {k: v for k, v in x.items()
                               if k not in ("title", "description")} for x in product["listings"]}
    return {"option": "buy", "state": option["state"], "listings": listings,
            "regions": regions, "other": digest(extras)}


def snapshot(target, read):
    package = PACKAGES[target]
    require(package == CATALOG[target]["package"] and set(CATALOG["products"]) == set(SKUS),
            "catalog_identity")
    products = {sku: sanitize(read(package, sku), package, sku) for sku in SKUS}
    require(any(products.values()), "all_products_missing")
    state = {"package": package, "products": products}
    validate_snapshot(target, state)
    return state


def gaps(target, state):
    require(state["package"] == PACKAGES[target], "wrong_package")
    result = {}
    for sku in SKUS:
        desired = CATALOG["products"][sku]
        item = state["products"][sku]
        if not item:
            result[sku] = ["missing"]
            continue
        issues = []
        if item["option"] != CATALOG["option"] or item["state"] != CATALOG["state"]:
            issues.append("option_or_state")
        for locale in ("en-US", "pl-PL"):
            if item["listings"].get(locale) != digest(desired[locale]):
                issues.append(locale + "_review")
        if item["regions"].get(CATALOG["region"]) != [CATALOG["availability"], "PLN " + desired["grossPLN"] + "0000000"]:
            issues.append("PL_availability_or_gross_price")
        if "regionalCount" in CATALOG[target] and len(item["regions"]) != CATALOG[target]["regionalCount"]:
            issues.append("region_count")
        result[sku] = issues
    return result


def validate_snapshot(target, state):
    require(state["package"] == PACKAGES[target] and set(state["products"]) == set(SKUS)
            and set(state) == {"package", "products"}, "wrong_target")
    for item in state["products"].values():
        if item is None:
            continue
        require(set(item) == {"option", "state", "listings", "regions", "other"}
                and item["option"] == "buy" and item["state"] in ("DRAFT", "ACTIVE", "INACTIVE")
                and re.fullmatch("[a-f0-9]{64}", item["other"]), "invalid_product")
        require(item["listings"] and item["regions"], "incomplete_product")
        for locale, fingerprint in item["listings"].items():
            require(re.fullmatch("[a-z]{2,3}(-[A-Za-z0-9]{2,8})*", locale)
                    and re.fullmatch("[a-f0-9]{64}", fingerprint), "invalid_listing")
        for code, (availability, price) in item["regions"].items():
            require(re.fullmatch("[A-Z]{2}", code) and availability in AVAILABILITY, "invalid_region")
            require((price is None and availability == "NO_LONGER_AVAILABLE") or
                    (price and re.fullmatch(r"[A-Z]{3} (0|[1-9][0-9]{0,11})[.][0-9]{9}", price)
                     and price[4:] != "0.000000000"), "invalid_price")


def review(target, before, after):
    """Bind the owner approval to a single operation and complete catalog snapshots."""
    for state in (before, after):
        validate_snapshot(target, state)
    changed = [key for key in SKUS if before["products"][key] != after["products"][key]]
    require(len(changed) == 1, "one_product_required")
    sku = changed[0]
    old = before["products"][sku]
    new = after["products"][sku]
    require(new, "deletion_forbidden")
    if old is None:
        require(new["state"] == "DRAFT", "draft_required")
        phase = "create"
    else:
        changes = {key for key in new if old[key] != new[key]}
        if changes == {"state"}:
            require(old["state"] == "DRAFT" and new["state"] == "ACTIVE", "invalid_activation")
            phase = "activate"
        else:
            require(changes == {"regions"}, "mixed_or_unsupported_change")
            phase = "pricing"
    require("PL_availability_or_gross_price" not in gaps(target, after)[sku], "unexpected_PL_target")
    if target == "stage" and phase == "create":
        require(set(new["listings"]) == {"pl-PL"} and set(new["regions"]) == {"PL"},
                "stage_draft_shape")
    if phase in ("create", "activate"):
        # Proposed copy is advisory. Bind actual reviewed text via listing hashes.
        require("pl-PL" in new["listings"], "polish_listing_required")
        if target == "production":
            require(any(locale.startswith("en-") for locale in new["listings"])
                    and "region_count" not in gaps(target, after)[sku], "production_coverage")
    old_regions = old["regions"] if old else {}
    for code, config in new["regions"].items():
        if code in EXCLUDED and config[0] != "NO_LONGER_AVAILABLE":
            require(phase == "pricing" and old_regions.get(code) == config, "excluded_market")
    changes = {code: [old_regions.get(code), new["regions"].get(code)]
               for code in sorted(set(old_regions) | set(new["regions"]))
               if old_regions.get(code) != new["regions"].get(code)}
    if target == "stage" and phase == "pricing":
        require(len(changes) == 1, "one_stage_price_required")
        previous, proposed = next(iter(changes.values()))
        require(previous and proposed and previous[0] == proposed[0] and previous[1] and proposed[1]
                and previous[1][:3] == proposed[1][:3]
                and all(len(price.split(".")[0][4:]) <= 6 for price in (previous[1], proposed[1])),
                "unsupported_stage_price")
    return {"package": PACKAGES[target], "sku": sku, "phase": phase, "changes": changes,
            "listings": new["listings"], "before": digest(before), "after": digest(after), "policy": digest(CATALOG)}


def reconcile(plan, approval, observed):
    require(digest(plan) == approval, "approval_mismatch")
    if digest(observed) == plan["after"]:
        return "matches_target_do_not_repeat"
    require(digest(observed) == plan["before"], "drift_stop")
    return "matches_source_review_only"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", choices=PACKAGES)
    parser.add_argument("mode", choices=["snapshot", "plan", "check", "verify"])
    parser.add_argument("--before", type=Path)
    parser.add_argument("--after", type=Path)
    parser.add_argument("--approval")
    args = parser.parse_args()
    if args.mode != "snapshot":
        require(args.before and args.after, "snapshots_required")
        plan = review(args.target, json.loads(args.before.read_text()), json.loads(args.after.read_text()))
        if args.mode == "plan":
            print(json.dumps({"review": plan, "approvalDigest": digest(plan)}, indent=2))
            return
        require(args.approval == digest(plan), "approval_mismatch")
    # Never accept a token from argv, environment, disk or echo-enabled stdin.
    with warnings.catch_warnings():
        warnings.simplefilter("error", getpass.GetPassWarning)
        token = getpass.getpass("Temporary OWNER OAuth token for " + PACKAGES[args.target] + " (hidden): ")
    require(re.fullmatch(r"[!-~]{1,4096}", token), "invalid_token")
    observed = snapshot(args.target, lambda package, sku: read_product(package, sku, token))
    del token
    if args.mode == "snapshot":
        print(json.dumps(observed, indent=2, sort_keys=True))
        print(json.dumps({"differences": gaps(args.target, observed), "snapshot": digest(observed),
                          "manual": "Verify all territory pairs, track exclusions and merchandising in Console"}),
              file=sys.stderr)
        return
    status = reconcile(plan, args.approval, observed)
    print(status)
    if args.mode == "verify":
        require(status == "matches_target_do_not_repeat", "readback_mismatch")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        sys.exit("STOP. Check target, snapshot format, approval, market exclusions and provider readback. No writes performed.")
