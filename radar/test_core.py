"""Checks for source normalization, recurrence, momentum and weekly history."""

import copy
import json
import unittest
from datetime import date
from pathlib import Path

from radar.core import make_snapshot, render_report, update_history


ROWS = json.loads((Path(__file__).parent / "fixtures" / "fictional-anime.json").read_text(encoding="utf-8"))["media"]


class RadarTests(unittest.TestCase):
    def test_baseline_and_recurring_non_spoiler_themes(self) -> None:
        snapshot = make_snapshot(ROWS, date(2026, 11, 4), source="Fixture")
        self.assertEqual(snapshot["week"], "2026-W45")
        self.assertEqual(snapshot["anime"][0]["score"], 100)
        themes = {item["name"]: item for item in snapshot["themes"]}
        self.assertEqual(themes["Action"]["support"], 3)
        self.assertEqual(themes["Magic"]["support"], 2)
        self.assertNotIn("Hidden Twist", themes)
        self.assertIn("fictional demo fixture", render_report(snapshot, None))

    def test_movement_and_same_week_rerun(self) -> None:
        first = make_snapshot(ROWS, date(2026, 11, 4), source="Fixture")
        later_rows = copy.deepcopy(ROWS)
        later_rows[0], later_rows[1] = later_rows[1], later_rows[0]
        second = make_snapshot(later_rows, date(2026, 11, 11), first, source="Fixture")
        self.assertEqual(second["anime"][0]["movement"], 1)
        self.assertEqual(second["anime"][1]["movement"], -1)
        history = update_history([first, second], second)
        self.assertEqual(len(history), 2)
        self.assertIn("+1", render_report(second, first))

    def test_too_few_entries_do_not_create_snapshot(self) -> None:
        with self.assertRaisesRegex(ValueError, "five valid"):
            make_snapshot(ROWS[:4], date(2026, 11, 4))


if __name__ == "__main__":
    unittest.main()
