"""Create one weekly anime trend snapshot and a readable report, without AI."""

from __future__ import annotations

import argparse
import json
import sys
from datetime import date, datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from radar.anilist import fetch_top_anime
from radar.core import make_snapshot, render_report, update_history


def _write_atomic(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(content, encoding="utf-8")
    temporary.replace(path)


def main() -> None:
    parser = argparse.ArgumentParser(description="RIFTLINE weekly trend radar")
    parser.add_argument("--live", action="store_true", help="Fetch one public AniList page")
    parser.add_argument("--fixture", type=Path, help="Use a local fictional fixture for testing")
    parser.add_argument("--as-of", type=date.fromisoformat, default=datetime.now(timezone.utc).date())
    parser.add_argument("--output-dir", type=Path, default=ROOT / "radar" / "data")
    args = parser.parse_args()
    if args.live == bool(args.fixture):
        parser.error("Choose exactly one of --live or --fixture")

    rows = fetch_top_anime() if args.live else json.loads(args.fixture.read_text(encoding="utf-8"))["media"]
    source = "AniList" if args.live else "Fixture"
    history_file = args.output_dir / "history.json"
    history = json.loads(history_file.read_text(encoding="utf-8"))["weeks"] if history_file.exists() else []
    current_week = f"{args.as_of.isocalendar().year}-W{args.as_of.isocalendar().week:02d}"
    previous = max((item for item in history if item["week"] < current_week), key=lambda item: item["week"], default=None)
    snapshot = make_snapshot(rows, args.as_of, previous, source=source)
    updated = update_history(history, snapshot)
    report = render_report(snapshot, previous)

    _write_atomic(history_file, json.dumps({"version": 1, "weeks": updated}, ensure_ascii=False, indent=2) + "\n")
    _write_atomic(args.output_dir / "latest.md", report)
    print(f"{snapshot['week']}: {len(snapshot['anime'])} anime, {len(snapshot['themes'])} recurring themes; {args.output_dir / 'latest.md'}")


if __name__ == "__main__":
    main()
