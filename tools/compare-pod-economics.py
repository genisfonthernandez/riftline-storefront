"""Show how acquisition and fixed costs change POD profitability."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from operations.pod_profiles import compare_profiles


def money(minor: int) -> str:
    sign = "-" if minor < 0 else ""
    whole, cents = divmod(abs(minor), 100)
    return f"{sign}{whole}.{cents:02d}"


def main() -> None:
    scenarios = json.loads((ROOT / "operations" / "scenarios.json").read_text(encoding="utf-8"))["scenarios"]
    config = json.loads((ROOT / "operations" / "pod_profiles.json").read_text(encoding="utf-8"))
    for result in compare_profiles(scenarios, config):
        print(result["label"])
        print(f"  Delivered order: {money(result['delivered_contribution_minor'])} EUR")
        print(f"  Maximum supplier product cost at break-even: {money(result['max_supplier_product_cost_for_break_even_order_minor'])} EUR")
        print(f"  Full return: {money(result['full_return_contribution_minor'])} EUR")
        print(f"  Monthly fixed assumption: {money(result['fixed_overhead_minor'])} EUR")
        print(f"  One delivered order in month, after fixed: {money(result['first_order_month_net_minor'])} EUR")
        print(f"  100 orders, 8 full returns, after fixed: {money(result['monthly_net_at_100_orders_minor'])} EUR")
        print(f"  Break-even volume at same return mix: {result['break_even_orders_at_same_mix']} orders\n")
    print("Only customer checkout amounts were observed. Supplier, fees, marketing and fixed costs are assumptions.")


if __name__ == "__main__":
    main()
