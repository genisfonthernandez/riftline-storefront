"""Validate simulated order timelines and calculate contribution in minor units."""

from __future__ import annotations

from datetime import date

from operations.provider import MockProvider


COST_KEYS = (
    "production",
    "provider_shipping",
    "packaging",
    "payment",
    "license",
    "marketing",
    "support",
    "return_shipping",
    "platform",
)

NEXT_STATES = {
    "placed_test": {"production_queued", "cancelled"},
    "production_queued": {"in_production", "cancelled"},
    "in_production": {"shipped_simulated"},
    "shipped_simulated": {"delivered_simulated"},
    "delivered_simulated": {"return_requested"},
    "return_requested": {"returned_simulated"},
    "returned_simulated": set(),
    "cancelled": set(),
}


def _amount(value: object, label: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise ValueError(f"{label} must be a nonnegative integer in minor currency units")
    return value


def calculate(scenario: dict) -> dict:
    """Return a fully local projection; never sends or updates an order."""
    if scenario.get("provider") != "MOCK-POD":
        raise ValueError("Only the MOCK-POD provider is allowed in simulations")

    quantity = _amount(scenario["quantity"], "quantity")
    stock_before = _amount(scenario["stock_before"], "stock_before")
    if quantity == 0 or quantity > stock_before:
        raise ValueError("Quantity must be positive and available in test stock")
    if not isinstance(scenario["restock_on_return"], bool):
        raise ValueError("restock_on_return must be a boolean")

    gross = scenario["gross"]
    refund = scenario["refund"]
    costs = scenario["costs"]
    for key in ("product", "shipping", "discount", "tax_collected"):
        _amount(gross[key], f"gross.{key}")
    for key in ("customer", "tax"):
        _amount(refund[key], f"refund.{key}")
    for key in COST_KEYS:
        _amount(costs[key], f"costs.{key}")

    customer_total = gross["product"] + gross["shipping"] - gross["discount"]
    if customer_total < 0 or gross["tax_collected"] > customer_total:
        raise ValueError("Discount or tax exceeds customer total")
    if refund["customer"] > customer_total or refund["tax"] > gross["tax_collected"]:
        raise ValueError("Refund exceeds collected amount")
    if refund["tax"] > refund["customer"]:
        raise ValueError("Tax refund exceeds customer refund")

    events = scenario["events"]
    if not events or events[0]["state"] != "placed_test":
        raise ValueError("Timeline must begin with placed_test")
    previous_state = None
    previous_date = None
    for event in events:
        state = event["state"]
        if state not in NEXT_STATES:
            raise ValueError(f"Unknown order state: {state}")
        event_date = date.fromisoformat(event["at"])
        if previous_date and event_date < previous_date:
            raise ValueError("Timeline dates must be ordered")
        if previous_state and state not in NEXT_STATES[previous_state]:
            raise ValueError(f"Invalid transition: {previous_state} -> {state}")
        previous_state, previous_date = state, event_date

    tax_liability = gross["tax_collected"] - refund["tax"]
    customer_receipts = customer_total - refund["customer"]
    merchant_revenue = customer_receipts - tax_liability
    gross_profit = merchant_revenue - sum(costs[key] for key in ("production", "packaging", "license"))
    before_marketing = merchant_revenue - sum(costs[key] for key in COST_KEYS if key != "marketing")
    profit = before_marketing - costs["marketing"]

    alerts = []
    if costs["provider_shipping"] > gross["shipping"]:
        alerts.append("shipping_subsidy")
    if before_marketing < 0:
        alerts.append("negative_before_marketing")
    if profit < 0:
        alerts.append("negative_after_marketing")
    if "return_requested" in (event["state"] for event in events):
        alerts.append("return_or_incident")

    provider_job = MockProvider().job_for(scenario["id"], [event["state"] for event in events])
    stock_after = stock_before - quantity
    if previous_state == "cancelled" or (previous_state == "returned_simulated" and scenario["restock_on_return"]):
        stock_after += quantity

    return {
        "scenario": scenario["id"],
        "order_ref": scenario["order_ref"],
        "market": scenario["market"],
        "currency": scenario["currency"],
        "source": scenario["source"],
        "provider": "MOCK-POD",
        "provider_job": provider_job,
        "state": previous_state,
        "test_stock_before": stock_before,
        "test_stock_after": stock_after,
        "customer_total_minor": customer_total,
        "customer_receipts_minor": customer_receipts,
        "tax_liability_minor": tax_liability,
        "merchant_revenue_minor": merchant_revenue,
        "gross_profit_minor": gross_profit,
        "contribution_before_marketing_minor": before_marketing,
        "marketing_minor": costs["marketing"],
        "profit_after_marketing_minor": profit,
        "break_even_acquisition_cost_minor": max(0, before_marketing),
        "profit_margin_bps": profit * 10000 // merchant_revenue if merchant_revenue else None,
        "shipping_difference_minor": gross["shipping"] - costs["provider_shipping"],
        "alerts": alerts,
        "events": events,
    }


def forecast_month(delivered: dict, returned: dict, forecast: dict) -> dict:
    """Model a hypothetical monthly cohort without combining currencies."""
    if delivered["state"] != "delivered_simulated" or returned["state"] != "returned_simulated":
        raise ValueError("Monthly forecast requires delivered and returned branches")
    if (delivered["market"], delivered["currency"]) != (returned["market"], returned["currency"]):
        raise ValueError("A cohort cannot mix markets or currencies")
    orders = _amount(forecast["orders"], "forecast.orders")
    returns = _amount(forecast["returns"], "forecast.returns")
    sessions = _amount(forecast["sessions"], "forecast.sessions")
    carts = _amount(forecast["carts"], "forecast.carts")
    checkouts = _amount(forecast["checkouts"], "forecast.checkouts")
    overhead = _amount(forecast["fixed_overhead_minor"], "forecast.fixed_overhead_minor")
    if not (0 < orders <= checkouts <= carts <= sessions) or returns > orders:
        raise ValueError("Cohort funnel and return counts must be consistent")

    delivered_count = orders - returns
    order_contribution = (
        delivered_count * delivered["profit_after_marketing_minor"]
        + returns * returned["profit_after_marketing_minor"]
    )
    marketing_spend = (
        delivered_count * delivered["marketing_minor"]
        + returns * returned["marketing_minor"]
    )
    revenue = (
        delivered_count * delivered["merchant_revenue_minor"]
        + returns * returned["merchant_revenue_minor"]
    )
    break_even_orders = None
    if order_contribution > 0:
        break_even_orders = (overhead * orders + order_contribution - 1) // order_contribution

    return {
        "market": delivered["market"],
        "currency": delivered["currency"],
        "orders": orders,
        "returns": returns,
        "conversion_bps": orders * 10000 // sessions,
        "return_rate_bps": returns * 10000 // orders,
        "marketing_spend_minor": marketing_spend,
        "roas_bps": revenue * 10000 // marketing_spend if marketing_spend else None,
        "order_contribution_minor": order_contribution,
        "fixed_overhead_minor": overhead,
        "projected_net_profit_minor": order_contribution - overhead,
        "break_even_orders_at_same_mix": break_even_orders,
        "simulated": True,
    }
