"""OWNER Play catalog review. Only production owner-apply can write."""
import argparse
from copy import deepcopy
from datetime import datetime, timezone
import getpass
import hashlib
import http.client
import json
from pathlib import Path
import re
import sys
import time
import unicodedata
from urllib.parse import urlencode
import warnings

PACKAGES = {"stage": "pl.kcswh.arcadepoker.stage", "production": "pl.kcswh.arcadepoker"}
SKUS = ("supporter_bronze", "supporter_silver", "supporter_gold")
POLICY = Path(__file__).with_suffix(".json")
AVAILABILITY = ("AVAILABLE", "NO_LONGER_AVAILABLE", "AVAILABLE_IF_RELEASED", "AVAILABLE_FOR_OFFERS_ONLY")
EXCLUDED = {"DZ", "IR", "KR", "LY", "QA", "SY", "YE"}


class Stop(ValueError):
    """Only fixed local refusal codes are safe to display."""


def require(ok, code):
    if not ok:
        raise Stop(code)


def strict_json(data):
    def unique(pairs):
        result = dict(pairs)
        require(len(result) == len(pairs), "duplicate_key")
        return result

    def invalid(_):
        raise Stop("invalid_number")

    return json.loads(data, object_pairs_hook=unique, parse_constant=invalid, parse_float=invalid)


CATALOG = strict_json(POLICY.read_bytes())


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
        data = strict_json(raw)
        if response.status == 404 and data.get("error", {}).get("status") == "NOT_FOUND":
            return None
        require(response.status == 200, "read_failed")
        require(isinstance(data, dict) and "error" not in data, "read_failed")
        return data
    finally:
        conn.close()


def price_string(price):
    require(isinstance(price, dict) and set(price) <= {"currencyCode", "units", "nanos"}, "unexpected_money")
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
    require(isinstance(product["purchaseOptions"], list) and len(product["purchaseOptions"]) == 1,
            "one_option_required")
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
        require(set(item) <= {"regionCode", "availability", "price"}, "unexpected_region_field")
        code = item["regionCode"]
        availability = item["availability"]
        require(re.fullmatch("[A-Z]{2}", code) and code not in regions and availability in AVAILABILITY,
                "unexpected_region")
        regions[code] = [availability, price_string(item["price"]) if "price" in item else None]
    require(listings and regions, "incomplete_product")
    # Bind other provider settings to the snapshot without printing them.
    require("option" not in product and "listingExtras" not in product, "unsupported_product_field")
    extras = {k: v for k, v in product.items() if k not in ("listings", "purchaseOptions")}
    extras["option"] = {k: v for k, v in option.items()
                        if k not in ("regionalPricingAndAvailabilityConfigs", "state")}
    extras["listingExtras"] = {x["languageCode"]: {k: v for k, v in x.items()
                               if k not in ("title", "description")} for x in product["listings"]}
    result = {"option": "buy", "state": option["state"], "listings": listings,
              "regions": regions, "other": digest(extras)}
    if "regionsVersion" in product:
        version = product["regionsVersion"]
        require(set(version) == {"version"} and re.fullmatch(r"[0-9]{4}/(0[1-9]|1[0-2])", version["version"]),
                "invalid_regions_version")
        result["regionsVersion"] = version["version"]
    return result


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
    require(any(state["products"].values()), "all_products_missing")
    for item in state["products"].values():
        if item is None:
            continue
        require(set(item) - {"regionsVersion"} == {"option", "state", "listings", "regions", "other"}
                and ("regionsVersion" not in item or re.fullmatch(r"[0-9]{4}/(0[1-9]|1[0-2])", item["regionsVersion"]))
                and item["option"] == "buy" and item["state"] in ("DRAFT", "ACTIVE", "INACTIVE")
                and re.fullmatch("[a-f0-9]{64}", item["other"]), "invalid_product")
        require(item["listings"] and item["regions"], "incomplete_product")
        for locale, fingerprint in item["listings"].items():
            require(re.fullmatch("[a-z]{2,3}(-[A-Za-z0-9]{2,8})*", locale)
                    and re.fullmatch("[a-f0-9]{64}", fingerprint), "invalid_listing")
        for code, pair in item["regions"].items():
            require(isinstance(pair, list) and len(pair) == 2, "invalid_region")
            availability, price = pair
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
    if phase == "pricing":
        require(set(old_regions) == set(new["regions"]), "changed_region_set")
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


def today():
    return datetime.now(timezone.utc).date().isoformat()


def validate_offer(offer):
    fields = {"schema", "environment", "package", "sku", "phase", "option", "checkedOn",
              "regionsVersion", "listings", "regions"}
    require(isinstance(offer, dict) and set(offer) == fields and type(offer["schema"]) is int
            and offer["schema"] == 1, "invalid_offer")
    require(offer["environment"] == "production" and offer["package"] == PACKAGES["production"]
            and offer["sku"] in SKUS and offer["option"] == "buy"
            and offer["phase"] in ("create", "pricing", "activate"), "invalid_identity")
    require(offer["checkedOn"] == today(), "console_verification_required_today_utc")
    require(re.fullmatch(r"[0-9]{4}/(0[1-9]|1[0-2])", offer["regionsVersion"]), "invalid_regions_version")
    require(isinstance(offer["listings"], dict) and "pl-PL" in offer["listings"]
            and any(key.startswith("en-") for key in offer["listings"]), "missing_translation")
    for locale, values in offer["listings"].items():
        require(re.fullmatch("[a-z]{2,3}(-[A-Za-z0-9]{2,8})*", locale)
                and isinstance(values, list) and len(values) == 2, "invalid_listing")
        for value, maximum in zip(values, (55, 200)):
            require(isinstance(value, str) and value.strip() and len(value) <= maximum
                    and all(not unicodedata.category(c).startswith("C") for c in value), "invalid_text")
    require(isinstance(offer["regions"], dict)
            and len(offer["regions"]) == CATALOG["production"]["regionalCount"], "production_coverage")
    for code, pair in offer["regions"].items():
        require(re.fullmatch("[A-Z]{2}", code) and isinstance(pair, list) and len(pair) == 2
                and pair[0] in ("AVAILABLE", "NO_LONGER_AVAILABLE") and isinstance(pair[1], str)
                and re.fullmatch(r"[A-Z]{3} (0|[1-9][0-9]{0,11})[.][0-9]{9}", pair[1])
                and pair[1][4:] != "0.000000000", "invalid_region_or_price")


def region_config(code, pair):
    availability, price = pair
    units, nanos = price[4:].split(".")
    return {"regionCode": code, "availability": availability,
            "price": {"currencyCode": price[:3], "units": units, "nanos": int(nanos)}}


def matching_territories(reference, regions):
    return reference.keys() == regions.keys() and all(
        price is not None and price[:3] == regions[code][1][:3]
        for code, (_, price) in reference.items())


def owner_plan(offer, products):
    """Derive both the sanitized receipt and the private wire body from fresh product reads."""
    validate_offer(offer)
    sku, phase, package = offer["sku"], offer["phase"], offer["package"]
    before = snapshot("production", lambda _, key: products[key])
    version = {"version": offer["regionsVersion"]}
    source = products[sku]
    identity = {"packageName": package, "productId": sku}
    listings = [{"languageCode": code, "title": title, "description": description}
                for code, (title, description) in offer["listings"].items()]
    regions = offer["regions"]
    if phase == "create":
        require(source is None, "already_exists")
        # Never construct a territory list from the historical count or a currency conversion.
        require(all(pair[0] == "AVAILABLE" for pair in regions.values()), "invalid_initial_availability")
        require(any(item and item.get("regionsVersion") == offer["regionsVersion"]
                    and matching_territories(item["regions"], regions)
                    for item in before["products"].values()), "no_matching_territory_reference")
        option = {"purchaseOptionId": "buy", "buyOption": {}, "state": "DRAFT",
                  "regionalPricingAndAvailabilityConfigs": [region_config(k, v) for k, v in regions.items()]}
        target = {**identity, "listings": listings, "purchaseOptions": [option], "regionsVersion": version}
    else:
        require(source and source.get("regionsVersion") == version, "missing_product_or_version_drift")
        require(set(source) <= {"packageName", "productId", "listings", "purchaseOptions", "regionsVersion",
                                "taxAndComplianceSettings", "restrictedPaymentCountries", "offerTags"},
                "unknown_product_field")
        target = deepcopy(source)
        option = target["purchaseOptions"][0]
        require(set(option) == {"purchaseOptionId", "buyOption", "state", "regionalPricingAndAvailabilityConfigs"}
                and set(option["buyOption"]) <= {"legacyCompatible", "multiQuantityEnabled"}
                and all(type(value) is bool for value in option["buyOption"].values()), "unsupported_option_fields")
        require(sorted(source["listings"], key=lambda x: x["languageCode"]) ==
                sorted(listings, key=lambda x: x["languageCode"]), "listing_mismatch")
        previous = before["products"][sku]["regions"]
        require(set(previous) == set(regions), "changed_region_set")
        if phase == "activate":
            require(previous == regions, "activation_must_preserve_coverage")
            option["state"] = "ACTIVE"
        else:
            for index, config in enumerate(option["regionalPricingAndAvailabilityConfigs"]):
                code = config["regionCode"]
                if regions[code] != previous[code]:
                    require(previous[code][1] and previous[code][1][:3] == regions[code][1][:3]
                            and previous[code][0] in ("AVAILABLE", "NO_LONGER_AVAILABLE"), "unsupported_price_change")
                    option["regionalPricingAndAvailabilityConfigs"][index] = region_config(code, regions[code])
    after = deepcopy(before)
    after["products"][sku] = sanitize(target, package, sku)
    plan = review("production", before, after)
    require(plan["phase"] == phase, "wrong_phase")
    if phase == "activate":
        payload = {"requests": [{"activatePurchaseOptionRequest": {**identity, "purchaseOptionId": "buy"}}]}
    else:
        writable = {k: v for k, v in option.items() if k != "state"}
        payload = {**identity, "listings": target["listings"], "purchaseOptions": [writable]}
    plan.update(schema=1, environment="production", option="buy", regionsVersion=offer["regionsVersion"],
                checkedOn=offer["checkedOn"], source=digest(products), offer=digest(offer), payload=digest(payload))
    return plan, payload


def display_review(offer, plan):
    print("Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track.")
    print("Do not appeal without a Korean GRAC rating.")
    print("PRIVATE OWNER review. Check exact listings, gross prices, markets and merchandising in Console.")
    print(json.dumps({k: v for k, v in offer.items() if k != "regions"}, ensure_ascii=False, indent=2))
    for code, (availability, price) in sorted(offer["regions"].items()):
        print(code, availability, price)
    print("Changes relative to Play")
    for code, (previous, proposed) in plan["changes"].items():
        print(code, previous, "->", proposed)
    print(json.dumps({k: v for k, v in plan.items() if k != "changes"}, indent=2))
    print("Approval SHA-256", digest(plan))


def require_terminal():
    require(sys.stdin.isatty() and sys.stdout.isatty() and sys.stderr.isatty(), "private_terminal_required")


def read_catalog(token, last):
    # Recheck the affected SKU last, especially for creation (allowMissing is an upsert).
    return {sku: read_product(PACKAGES["production"], sku, token)
            for sku in sorted(SKUS, key=lambda key: key == last)}


def apply_reviewed_change(offer, products, approval, token):
    require_terminal()
    plan, _ = owner_plan(offer, products)
    require(approval == digest(plan), "approval_mismatch")
    display_review(offer, plan)
    package, phase, sku = plan["package"], plan["phase"], plan["sku"]
    print("STOP unless OWNER has exclusive access and verified Console coverage and merchandising today.")
    print("Activation can expose purchases immediately. Creation can overwrite a concurrent product.")
    reply = input("Type EXCLUSIVE followed by package, phase and full approval digest, or Enter to abort: ")
    require(reply == f"EXCLUSIVE {package} {phase} {approval}", "confirmation_missing")
    fresh, payload = owner_plan(offer, read_catalog(token, sku))
    require(digest(fresh) == approval and digest(strict_json(POLICY.read_bytes())) == plan["policy"], "drift_stop")

    base = f"/androidpublisher/v3/applications/{package}"
    if phase == "activate":
        method = "POST"
        path = f"{base}/oneTimeProducts/{sku}/purchaseOptions:batchUpdateStates"
    else:
        method = "PATCH"
        query = urlencode({"allowMissing": "true" if phase == "create" else "false",
                           "updateMask": "listings,purchaseOptions" if phase == "create" else "purchaseOptions",
                           "regionsVersion.version": plan["regionsVersion"]})
        path = f"{base}/onetimeproducts/{sku}?{query}"
    print("Sending once. If interrupted, reconcile in Console before any further action.", flush=True)
    conn = http.client.HTTPSConnection("androidpublisher.googleapis.com", timeout=20)
    try:
        # http.client does not follow redirects or automatically retry writes.
        conn.request(method, path, body=json.dumps(payload).encode(),
                     headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
        print("HTTP", conn.getresponse().status)
    except Exception:
        print("Response unavailable. Checking actual state.")
    finally:
        conn.close()

    status = "readback_unconfirmed"
    for delay in (0, 2, 5):
        if delay:
            time.sleep(delay)
        try:
            observed = snapshot("production", lambda app, key: read_product(app, key, token))
        except Exception:
            status = "readback_unconfirmed"
            continue
        fingerprint = digest(observed)
        print("Observed catalog SHA-256", fingerprint)
        if fingerprint == plan["after"]:
            return "matches_target_do_not_repeat"
        if fingerprint != plan["before"]:
            return "drift_stop"
        status = "source_only_unresolved"
    return status


def main():
    class Parser(argparse.ArgumentParser):
        def error(self, message):
            raise Stop("invalid_arguments")

    parser = Parser(description=__doc__, allow_abbrev=False)
    parser.add_argument("target", choices=PACKAGES)
    parser.add_argument("mode", choices=["snapshot", "plan", "check", "verify", "owner-review", "owner-apply"])
    parser.add_argument("--before", type=Path)
    parser.add_argument("--after", type=Path)
    parser.add_argument("--approval")
    parser.add_argument("--offer", type=Path)
    args = parser.parse_args()
    owner = args.mode in ("owner-review", "owner-apply")
    if owner:
        require_terminal()
        require(args.target == "production" and args.offer and not args.before and not args.after,
                "production_offer_required")
        require((args.approval is None if args.mode == "owner-review" else
                 args.approval and re.fullmatch("[a-f0-9]{64}", args.approval)), "approval_required")
        offer = strict_json(args.offer.read_bytes())
        validate_offer(offer)
    elif args.mode != "snapshot":
        require(args.before and args.after, "snapshots_required")
        plan = review(args.target, strict_json(args.before.read_bytes()), strict_json(args.after.read_bytes()))
        if args.mode == "plan":
            print(json.dumps({"review": plan, "approvalDigest": digest(plan)}, indent=2))
            return
        require(args.approval == digest(plan), "approval_mismatch")
    # Never accept a token from argv, environment, disk or echo-enabled stdin.
    with warnings.catch_warnings():
        warnings.simplefilter("error", getpass.GetPassWarning)
        token = getpass.getpass("Temporary OWNER OAuth token for " + PACKAGES[args.target] + " (hidden): ")
    require(re.fullmatch(r"[!-~]{1,4096}", token), "invalid_token")
    if owner:
        products = read_catalog(token, offer["sku"])
        if args.mode == "owner-review":
            display_review(offer, owner_plan(offer, products)[0])
            return
        status = apply_reviewed_change(offer, products, args.approval, token)
        print(status)
        require(status == "matches_target_do_not_repeat", "reconcile_in_console_do_not_retry")
        return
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
    except Stop as error:
        sys.exit("STOP. " + str(error))
    except (Exception, KeyboardInterrupt):
        sys.exit("STOP. Invalid input or unconfirmed operation. Check Console before proceeding. Never retry blindly.")
