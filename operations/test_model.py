"""Economic and timeline checks for the offline operations model."""

import copy
import json
import unittest
from pathlib import Path

from operations.model import calculate, forecast_month
from operations.pod_profiles import compare_profiles


SCENARIOS = {
    item["id"]: item
    for item in json.loads((Path(__file__).parent / "scenarios.json").read_text(encoding="utf-8"))["scenarios"]
}


class OperationsModelTests(unittest.TestCase):
    def test_observed_checkout_totals_and_projected_contribution(self) -> None:
        result = calculate(SCENARIOS["order-1001-us-delivered"])
        self.assertEqual(result["customer_total_minor"], 4614)
        self.assertEqual(result["contribution_before_marketing_minor"], 1854)
        self.assertEqual(result["profit_after_marketing_minor"], 1054)
        self.assertEqual(result["break_even_acquisition_cost_minor"], 1854)
        self.assertEqual(result["test_stock_after"], 19)
        self.assertTrue(result["provider_job"]["simulated"])
        self.assertEqual(result["provider_job"]["status"], "shipped")

    def test_full_refund_keeps_incurred_costs_and_flags_loss(self) -> None:
        result = calculate(SCENARIOS["order-1001-us-return-alternative"])
        self.assertEqual(result["merchant_revenue_minor"], 0)
        self.assertEqual(result["profit_after_marketing_minor"], -4710)
        self.assertIn("return_or_incident", result["alerts"])
        self.assertIsNone(result["profit_margin_bps"])
        self.assertEqual(result["test_stock_after"], 19)

    def test_invalid_transition_and_real_provider_are_rejected(self) -> None:
        scenario = copy.deepcopy(SCENARIOS["order-1001-us-delivered"])
        scenario["events"][1]["state"] = "delivered_simulated"
        with self.assertRaisesRegex(ValueError, "Invalid transition"):
            calculate(scenario)
        scenario = copy.deepcopy(SCENARIOS["order-1001-us-delivered"])
        scenario["provider"] = "PRINTFUL"
        with self.assertRaisesRegex(ValueError, "MOCK-POD"):
            calculate(scenario)

    def test_refund_cannot_exceed_collected_amount(self) -> None:
        scenario = copy.deepcopy(SCENARIOS["es-portal-mark"])
        scenario["refund"]["tax"] = 763
        with self.assertRaisesRegex(ValueError, "Refund exceeds"):
            calculate(scenario)

    def test_monthly_forecast_includes_returns_and_fixed_costs(self) -> None:
        delivered = calculate(SCENARIOS["order-1001-us-delivered"])
        returned = calculate(SCENARIOS["order-1001-us-return-alternative"])
        config = {"orders": 100, "returns": 8, "sessions": 3000, "carts": 160, "checkouts": 120, "fixed_overhead_minor": 120000}
        result = forecast_month(delivered, returned, config)
        self.assertEqual(result["projected_net_profit_minor"], -60712)
        self.assertEqual(result["break_even_orders_at_same_mix"], 203)

    def test_lean_pod_profiles_separate_order_margin_from_fixed_costs(self) -> None:
        config = json.loads((Path(__file__).parent / "pod_profiles.json").read_text(encoding="utf-8"))
        profiles = {item["id"]: item for item in compare_profiles(list(SCENARIOS.values()), config)}
        organic = profiles["lean-organic"]
        self.assertEqual(organic["delivered_contribution_minor"], 2084)
        self.assertEqual(organic["max_supplier_product_cost_for_break_even_order_minor"], 3684)
        self.assertEqual(organic["first_order_month_net_minor"], -2916)
        self.assertEqual(organic["monthly_net_at_100_orders_minor"], 156888)
        self.assertEqual(profiles["lean-paid"]["monthly_net_at_100_orders_minor"], 76888)
        self.assertEqual(profiles["stress-original"]["monthly_net_at_100_orders_minor"], -60712)


if __name__ == "__main__":
    unittest.main()
