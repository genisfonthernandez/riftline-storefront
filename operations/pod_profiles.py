"""Compare POD cost assumptions against the same observed test checkout."""

from __future__ import annotations

from copy import deepcopy

from operations.model import COST_KEYS, calculate, forecast_month


def _with_costs(base: dict, overrides: dict[str, int]) -> dict:
    scenario = deepcopy(base)
    for key, value in overrides.items():
        if key not in COST_KEYS or isinstance(value, bool) or not isinstance(value, int) or value < 0:
            raise ValueError(f"Invalid cost override: {key}")
        scenario["costs"][key] = value
    return scenario


def compare_profiles(scenarios: list[dict], config: dict) -> list[dict]:
    by_id = {scenario["id"]: scenario for scenario in scenarios}
    delivered_base = by_id[config["delivered_scenario"]]
    returned_base = by_id[config["returned_scenario"]]
    comparisons = []
    for profile in config["profiles"]:
        delivered_scenario = _with_costs(delivered_base, profile["delivered_cost_overrides"])
        delivered = calculate(delivered_scenario)
        returned = calculate(_with_costs(returned_base, profile["returned_cost_overrides"]))
        monthly = forecast_month(
            delivered,
            returned,
            {**config["monthly_funnel"], "fixed_overhead_minor": profile["fixed_overhead_minor"]},
        )
        comparisons.append({
            "id": profile["id"],
            "label": profile["label"],
            "currency": delivered["currency"],
            "delivered_contribution_minor": delivered["profit_after_marketing_minor"],
            "max_supplier_product_cost_for_break_even_order_minor": delivered_scenario["costs"]["production"] + delivered["profit_after_marketing_minor"],
            "full_return_contribution_minor": returned["profit_after_marketing_minor"],
            "fixed_overhead_minor": profile["fixed_overhead_minor"],
            "first_order_month_net_minor": delivered["profit_after_marketing_minor"] - profile["fixed_overhead_minor"],
            "monthly_net_at_100_orders_minor": monthly["projected_net_profit_minor"],
            "break_even_orders_at_same_mix": monthly["break_even_orders_at_same_mix"],
        })
    return comparisons
