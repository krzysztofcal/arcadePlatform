import copy
from pathlib import Path
import runpy
import unittest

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


if __name__ == "__main__":
    unittest.main()
