import copy
import io
from contextlib import redirect_stdout
from pathlib import Path
import runpy
import unittest
from unittest.mock import patch

api = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/ops/play-catalog.py"))
sku = api["SKUS"][0]


def fixture(package, product):
    spec = api["CATALOG"]["products"][product]
    return {"packageName": package, "productId": product,
            "listings": [{"languageCode": code, "title": spec[code][0], "description": spec[code][1]}
                         for code in ("en-US", "pl-PL")],
            "purchaseOptions": [{"purchaseOptionId": "buy", "buyOption": {}, "state": "ACTIVE",
                                 "regionalPricingAndAvailabilityConfigs": [
                                     {"regionCode": "PL", "availability": "AVAILABLE",
                                      "price": {"currencyCode": "PLN", "units": spec["grossPLN"].split(".")[0],
                                                "nanos": 990000000}}]}]}


class Catalog(unittest.TestCase):
    def setUp(self):
        self.after = api["snapshot"]("stage", fixture)
        self.before = copy.deepcopy(self.after)
        self.old = self.before["products"][sku]
        self.old["state"] = "DRAFT"

    def test_sanitized_and_exact_money(self):
        self.assertNotIn("Bronze Supporter", str(self.after))
        self.assertFalse(any(api["gaps"]("stage", self.after).values()))
        self.assertEqual(self.old["regions"]["PL"], ["AVAILABLE", "PLN 9.990000000"])
        self.assertRaises(ValueError, api["price_string"], {"currencyCode": "PLN", "nanos": True})

    def test_duplicate_region_and_wrong_package(self):
        product = fixture(api["PACKAGES"]["stage"], sku)
        self.assertRaises(ValueError, api["sanitize"], product, api["PACKAGES"]["production"], sku)
        product["purchaseOptions"][0]["regionalPricingAndAvailabilityConfigs"] *= 2
        self.assertRaises(ValueError, api["sanitize"], product, product["packageName"], sku)

    def test_approval_drift_and_retry(self):
        plan = api["review"]("stage", self.before, self.after)
        approval = api["digest"](plan)
        self.assertEqual(plan["phase"], "activate")
        check = api["reconcile"]
        self.assertEqual(check(plan, approval, self.before), "matches_source_review_only")
        self.assertEqual(check(plan, approval, self.after), "matches_target_do_not_repeat")
        self.assertRaises(ValueError, check, plan, "bad", self.before)
        self.before["products"]["supporter_gold"]["regions"]["PL"][1] = "PLN 1.000000000"
        self.assertRaises(ValueError, check, plan, approval, self.before)
        self.assertRaises(ValueError, api["review"], "stage", self.before, self.after)

    def test_separate_pricing_activation_and_creation(self):
        review = api["review"]
        self.old["regions"]["PL"][1] = "PLN 6.090000000"
        self.assertRaises(ValueError, review, "stage", self.before, self.after)
        self.old["state"] = "ACTIVE"
        self.assertEqual(review("stage", self.before, self.after)["phase"], "pricing")
        self.before["products"][sku] = None
        self.assertRaises(ValueError, review, "stage", self.before, self.after)
        self.after["products"][sku]["state"] = "DRAFT"
        self.assertRaises(ValueError, review, "stage", self.before, self.after)
        del self.after["products"][sku]["listings"]["en-US"]
        self.after["products"][sku]["listings"]["pl-PL"] = api["digest"](["Other", "Copy"])
        self.assertEqual(review("stage", self.before, self.after)["phase"], "create")
        draft = copy.deepcopy(self.after)
        self.after["products"][sku]["state"] = "ACTIVE"
        self.assertEqual(review("stage", draft, self.after)["phase"], "activate")

    def test_stage_writer_only_supports_one_existing_price_in_the_same_currency(self):
        self.old["state"] = "ACTIVE"
        regions = self.after["products"][sku]["regions"]
        regions["DE"] = ["AVAILABLE", "EUR 3.000000000"]
        check = lambda: api["review"]("stage", self.before, self.after)
        self.assertRaises(ValueError, check)
        self.old["regions"]["DE"] = ["AVAILABLE", "EUR 2.000000000"]
        self.assertEqual(check()["phase"], "pricing")
        self.old["regions"]["PL"][1] = "PLN 6.090000000"
        self.assertRaises(ValueError, check)
        self.old["regions"]["PL"][1] = "PLN 9.990000000"
        for config in (["NO_LONGER_AVAILABLE", None], ["AVAILABLE", "USD 1.000000000"]):
            regions["DE"] = config
            self.assertRaises(ValueError, check)
        del regions["DE"]
        self.assertRaises(ValueError, check)

    def test_production_cannot_reuse_stage_or_infer_territories(self):
        self.assertRaises(ValueError, api["review"], "production", self.before, self.after)
        production = api["snapshot"]("production", fixture)
        self.assertIn("region_count", api["gaps"]("production", production)[sku])
        self.assertNotEqual(api["digest"](production), api["digest"](self.after))

    def test_excluded_market_and_invalid_price(self):
        self.old["state"] = "ACTIVE"
        regions = self.after["products"][sku]["regions"]
        for code in api["EXCLUDED"]:
            regions[code] = ["AVAILABLE", "USD 1.000000000"]
            self.assertRaises(ValueError, api["review"], "stage", self.before, self.after)
            del regions[code]
        regions["PL"][1] = "PLN 9.990000001"
        self.assertRaises(ValueError, api["review"], "stage", self.before, self.after)


class Owner(unittest.TestCase):
    def setUp(self):
        self.package = api["PACKAGES"]["production"]
        self.products = {key: fixture(self.package, key) for key in api["SKUS"]}
        for product in self.products.values():
            product["regionsVersion"] = {"version": "2026/01"}
            product["purchaseOptions"][0]["regionalPricingAndAvailabilityConfigs"].append(
                {"regionCode": "DE", "price": {"currencyCode": "EUR", "units": "2"}, "availability": "AVAILABLE"})
        coverage = patch.dict(api["CATALOG"]["production"], regionalCount=2)
        coverage.start()
        self.addCleanup(coverage.stop)
        self.product = self.products[sku]
        self.option = self.product["purchaseOptions"][0]
        self.offer = {"schema": 1, "environment": "production", "package": self.package,
                      "sku": sku, "phase": "pricing", "option": "buy", "checkedOn": api["today"](),
                      "regionsVersion": "2026/01",
                      "listings": {x["languageCode"]: [x["title"], x["description"]] for x in self.product["listings"]},
                      "regions": {"PL": ["AVAILABLE", "PLN 9.990000000"], "DE": ["AVAILABLE", "EUR 3.000000001"]}}

    def plan(self):
        return api["owner_plan"](self.offer, self.products)

    def test_exact_review_and_no_mixed_or_lossy_changes(self):
        plan, payload = self.plan()
        self.assertNotIn("Bronze Supporter", str(plan))
        self.assertEqual(plan["payload"], api["digest"](payload))
        self.assertEqual(plan["changes"], {"DE": [["AVAILABLE", "EUR 2.000000000"], self.offer["regions"]["DE"]]})
        self.assertEqual(payload["purchaseOptions"][0]["regionalPricingAndAvailabilityConfigs"][1]["price"]["nanos"], 1)
        self.assertNotIn("state", payload["purchaseOptions"][0])
        self.assertRaises(ValueError, api["strict_json"], '{"x":1,"x":2}')
        for obj, change in [(self.offer, {"package": self.package + ".stage"}), (self.offer, {"url": "private"}),
                            (self.offer, {"phase": "activate"}), (self.offer, {"checkedOn": "2000-01-01"}),
                            (self.offer["listings"], {"pl-PL": ["other", "text"]}),
                            (self.offer["regions"], {"DE": ["AVAILABLE", "EUR 3.0000000001"]}),
                            (self.offer["regions"], {"PL": ["AVAILABLE", "PLN 9.990000001"]}),
                            (self.offer, {"regions": {"PL": self.offer["regions"]["PL"]}}),
                            (self.product, {"purchaseOptions": []}), (self.option, {"unknown": True}),
                            (self.option, {"newRegionsConfig": {"availability": "AVAILABLE"}}),
                            (self.product, {"regionsVersion": {"version": "2025/03"}})]:
            with patch.dict(obj, change):
                self.assertRaises(ValueError, self.plan)

    def test_activation_cannot_include_restricted_market(self):
        self.option["state"] = "DRAFT"
        self.offer["phase"] = "activate"
        self.option["regionalPricingAndAvailabilityConfigs"][1]["regionCode"] = "KR"
        del self.offer["regions"]["DE"]
        self.offer["regions"]["KR"] = ["AVAILABLE", "EUR 2.000000000"]
        self.assertRaisesRegex(ValueError, "excluded_market", self.plan)



    def execute(self, *, drift=False, response="success", approval=None, typed=None, policy=None):
        calls = []
        self.calls = calls
        self.output = io.StringIO()
        plan, _ = self.plan()
        digest = api["digest"](plan)
        source = copy.deepcopy(self.products)
        expected = copy.deepcopy(self.products)
        if self.offer["phase"] == "activate":
            expected[sku]["purchaseOptions"][0]["state"] = "ACTIVE"
        else:
            expected[sku] = copy.deepcopy(self.product)
            option = expected[sku]["purchaseOptions"][0]
            option["regionalPricingAndAvailabilityConfigs"][1]["price"].update(units="3", nanos=1)
            if self.offer["phase"] == "create":
                option["state"] = "DRAFT"

        def read(package, key, token):
            self.assertEqual(package, self.package)
            if drift and key == sku:
                source[key]["listings"][0]["title"] = "other"
            if calls and response == "timeout":
                raise TimeoutError("private token")
            if calls and response == "drift":
                expected[api["SKUS"][1]] = None
            return (expected if calls and response != "denied" else source)[key]

        def send(method, path, body, headers):
            calls.append((method, path, api["strict_json"](body)))
            if response == "lost":
                raise TimeoutError("private token")

        env = api["apply_reviewed_change"].__globals__
        with patch.dict(env, read_product=read), patch("builtins.input", return_value=typed or
                f"EXCLUSIVE {self.package} {self.offer['phase']} {digest}"), redirect_stdout(self.output), \
                patch("http.client.HTTPSConnection") as https, patch("time.sleep"), \
                patch.object(Path, "read_bytes", return_value=api["json"].dumps(policy or api["CATALOG"]).encode()), \
                patch("sys.stdin.isatty", return_value=True), patch.object(self.output, "isatty", return_value=True), \
                patch("sys.stderr.isatty", return_value=True):
            conn = https.return_value
            conn.request.side_effect = send
            conn.getresponse.return_value.status = 403 if response == "denied" else 200
            status = api["apply_reviewed_change"](self.offer, self.products, approval or digest, "private token")
            https.assert_called_once_with("androidpublisher.googleapis.com", timeout=20)
        self.assertNotIn("private token", self.output.getvalue())
        return status

    def test_terminal_and_explicit_absence_required(self):
        with patch("sys.stdin.isatty", return_value=False), patch("http.client.HTTPSConnection") as https:
            self.assertRaisesRegex(ValueError, "private_terminal_required", api["apply_reviewed_change"],
                                   self.offer, self.products, "bad", "fake")
            https.assert_not_called()
        read = api["read_product"]
        with patch("http.client.HTTPSConnection") as https:
            response = https.return_value.getresponse.return_value
            for status, body in [(200, b'null'), (404, b'{}'), (403, b'{"error":{"status":"NOT_FOUND"}}'),
                                 (302, b'{"location":"private"}')]:
                response.status = status
                response.read.return_value = body
                self.assertRaisesRegex(ValueError, "read_failed", read, self.package, sku, "fake")
            response.status = 404
            response.read.return_value = b'{"error":{"status":"NOT_FOUND"}}'
            self.assertIsNone(read(self.package, sku, "fake"))
            self.assertTrue(all(call.args[0] == "GET" for call in https.return_value.request.call_args_list))
        self.assertRaisesRegex(ValueError, "all_products_missing", api["snapshot"], "production", lambda *_: None)

    def test_owner_write_once_and_readback(self):
        for result in ("success", "lost", "timeout", "denied", "drift"):
            status = self.execute(response=result)
            self.assertEqual(status == "matches_target_do_not_repeat", result in ("success", "lost"))
            self.assertEqual(len(self.calls), 1)
            method, path, body = self.calls[0]
            self.assertEqual(method, "PATCH")
            self.assertIn(f"/{self.package}/onetimeproducts/{sku}?", path)
            self.assertIn("allowMissing=false", path)
            self.assertIn("updateMask=purchaseOptions", path)
            self.assertIn("regionsVersion.version=2026%2F01", path)

    def test_create_requires_complete_reference_including_unpriced_territories(self):
        self.offer["phase"] = "create"
        self.products[sku] = self.products["supporter_silver"] = None
        configs = self.products["supporter_gold"]["purchaseOptions"][0]["regionalPricingAndAvailabilityConfigs"]
        configs.append({"regionCode": "FR", "availability": "NO_LONGER_AVAILABLE"})
        self.assertRaisesRegex(ValueError, "no_matching_territory_reference", self.plan)
        configs.pop()
        configs[1]["price"]["currencyCode"] = "USD"
        self.assertRaisesRegex(ValueError, "no_matching_territory_reference", self.plan)
        configs[1] = {"regionCode": "DE", "availability": "NO_LONGER_AVAILABLE"}
        self.assertRaisesRegex(ValueError, "no_matching_territory_reference", self.plan)

    def test_owner_draft_creation_then_separate_activation(self):
        self.offer["phase"] = "create"
        self.products[sku] = None
        self.assertEqual(self.execute(), "matches_target_do_not_repeat")
        self.assertIn("allowMissing=true", self.calls[0][1])
        self.assertNotIn("state", self.calls[0][2]["purchaseOptions"][0])
        self.products[sku] = self.product
        self.offer["phase"] = "activate"
        self.offer["regions"]["DE"][1] = "EUR 2.000000000"
        self.option["state"] = "DRAFT"
        self.assertEqual(self.execute(), "matches_target_do_not_repeat")
        self.assertEqual(self.calls, [("POST", f"/androidpublisher/v3/applications/{self.package}/oneTimeProducts/{sku}/purchaseOptions:batchUpdateStates",
            {"requests": [{"activatePurchaseOptionRequest": {"packageName": self.package, "productId": sku, "purchaseOptionId": "buy"}}]})])

    def test_owner_zero_writes_on_drift_and_missing_approvals(self):
        for args in ({"approval": "bad"}, {"typed": "yes"}, {"drift": True}, {"policy": {"other": True}}):
            self.assertRaises(ValueError, self.execute, **args)
            self.assertEqual(self.calls, [])


if __name__ == "__main__":
    unittest.main()
