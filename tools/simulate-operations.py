"""Run the offline Phase 6 order and margin scenarios."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "operations" / "scenarios.json"
sys.path.insert(0, str(ROOT))

from operations.model import calculate, forecast_month


def money(minor: int, currency: str) -> str:
    sign = "-" if minor < 0 else ""
    whole, cents = divmod(abs(minor), 100)
    return f"{sign}{whole:,}.{cents:02d} {currency}"


def main() -> None:
    parser = argparse.ArgumentParser(description="Offline RIFTLINE order operations and economics")
    parser.add_argument("--scenario", default="all", help="Scenario ID, all or monthly")
    parser.add_argument("--format", choices=("text", "json"), default="text")
    args = parser.parse_args()

    fixture = json.loads(FIXTURE.read_text(encoding="utf-8"))
    scenarios = fixture["scenarios"]
    selected = [item for item in scenarios if args.scenario in ("all", item["id"])]
    monthly = None
    if args.scenario in ("all", "monthly"):
        by_id = {item["id"]: calculate(item) for item in scenarios}
        config = fixture["monthly_forecast"]
        monthly = forecast_month(by_id[config["delivered_scenario"]], by_id[config["returned_scenario"]], config)
        if (monthly["market"], monthly["currency"]) != (config["market"], config["currency"]):
            raise ValueError("Monthly forecast market does not match its order scenarios")
    if not selected and monthly is None:
        parser.error(f"Unknown scenario: {args.scenario}")
    results = [calculate(item) for item in selected]
    if args.format == "json":
        print(json.dumps({"orders": results, "monthly": monthly}, ensure_ascii=False, indent=2))
        return

    for result in results:
        currency = result["currency"]
        print(f"\n{result['scenario']} | {result['market']} | {result['order_ref']} | {result['state']}")
        print(f"  Customer total:             {money(result['customer_total_minor'], currency)}")
        print(f"  Merchant revenue after tax: {money(result['merchant_revenue_minor'], currency)}")
        print(f"  Gross profit:               {money(result['gross_profit_minor'], currency)}")
        print(f"  Before marketing:           {money(result['contribution_before_marketing_minor'], currency)}")
        print(f"  Marketing allocation:       {money(result['marketing_minor'], currency)}")
        print(f"  Profit after marketing:     {money(result['profit_after_marketing_minor'], currency)}")
        print(f"  Maximum break-even CAC:     {money(result['break_even_acquisition_cost_minor'], currency)}")
        print(f"  Test stock:                 {result['test_stock_before']} -> {result['test_stock_after']}")
        print(f"  Alerts: {', '.join(result['alerts']) or 'none'}")
        for event in result["events"]:
            print(f"    {event['at']} {event['state']}: {event['note']}")
    if monthly:
        roas = f"{monthly['roas_bps'] / 10000:.2f}x" if monthly["roas_bps"] is not None else "n/a"
        break_even = monthly["break_even_orders_at_same_mix"]
        print(f"\nHypothetical month ({fixture['monthly_forecast']['name']}) | {monthly['market']} | {monthly['orders']} orders, {monthly['returns']} returns")
        print(f"  Conversion: {monthly['conversion_bps'] / 100:.2f}% | Return rate: {monthly['return_rate_bps'] / 100:.2f}%")
        print(f"  Order contribution: {money(monthly['order_contribution_minor'], monthly['currency'])}")
        print(f"  Marketing spend: {money(monthly['marketing_spend_minor'], monthly['currency'])} | ROAS after refunds: {roas}")
        print(f"  Fixed overhead: {money(monthly['fixed_overhead_minor'], monthly['currency'])}")
        print(f"  Projected net profit: {money(monthly['projected_net_profit_minor'], monthly['currency'])}")
        print(f"  Break-even volume at same mix: {break_even if break_even is not None else 'unreachable'} orders")
    print("\nAll provider actions and unobserved costs are simulated; no fulfillment request is sent.")


if __name__ == "__main__":
    main()
