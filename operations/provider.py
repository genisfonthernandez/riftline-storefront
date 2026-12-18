"""Local provider adapter. It has no network, credentials or payment methods."""

from __future__ import annotations


class MockProvider:
    code = "MOCK-POD"

    def job_for(self, scenario_id: str, states: list[str]) -> dict | None:
        if "production_queued" not in states:
            return None
        if states[-1] == "cancelled":
            status = "cancelled"
        elif "shipped_simulated" in states:
            status = "shipped"
        elif "in_production" in states:
            status = "accepted"
        elif "production_queued" in states:
            status = "queued"
        else:
            status = "queued"
        return {
            "id": f"MOCK-{scenario_id}",
            "provider_code": self.code,
            "status": status,
            "tracking_code": f"SIM-{scenario_id}" if status == "shipped" else None,
            "simulated": True,
        }
