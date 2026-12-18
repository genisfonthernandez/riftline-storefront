"""Normalize trends, compare weeks and render a compact editorial report."""

from __future__ import annotations

from collections import defaultdict
from datetime import date


MAX_WEEKS = 12


def _clean(value: object) -> str:
    return " ".join(str(value or "").split())[:120]


def _escape(value: str) -> str:
    return (
        value.replace("\\", "\\\\")
        .replace("|", "\\|")
        .replace("[", "\\[")
        .replace("]", "\\]")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def make_snapshot(rows: list[dict], as_of: date, previous: dict | None = None, source: str = "AniList") -> dict:
    """Score rank and movement; use recurring, non-spoiler tags as theme signals."""
    previous_ranks = {item["id"]: item["rank"] for item in previous.get("anime", [])} if previous else {}
    anime = []
    theme_weights: dict[str, int] = defaultdict(int)
    theme_support: dict[str, int] = defaultdict(int)
    theme_labels: dict[str, str] = {}
    seen_ids = set()

    for row in rows:
        media_id = row.get("id")
        if not isinstance(media_id, int) or media_id <= 0 or media_id in seen_ids:
            continue
        title_data = row.get("title") or {}
        title = _clean(title_data.get("english") or title_data.get("romaji"))
        if not title:
            continue
        seen_ids.add(media_id)
        rank = len(anime) + 1
        if rank > 20:
            break
        old_rank = previous_ranks.get(media_id)
        movement = old_rank - rank if old_rank is not None else None
        base_score = 105 - rank * 5
        momentum = max(-20, min(20, movement * 2)) if movement is not None else 0
        score = max(0, min(100, base_score + momentum))
        anime.append({
            "id": media_id,
            "title": title,
            "rank": rank,
            "score": score,
            "movement": movement,
            "trend_activity": max(0, int(row.get("trending") or 0)),
            "url": f"https://anilist.co/anime/{media_id}",
        })

        themes_for_title = set()
        for genre in row.get("genres") or []:
            name = _clean(genre)
            if name and name.casefold() != "ecchi":
                themes_for_title.add(name)
        for tag in row.get("tags") or []:
            if (
                (tag.get("rank") or 0) >= 75
                and not tag.get("isGeneralSpoiler")
                and not tag.get("isMediaSpoiler")
                and not tag.get("isAdult")
            ):
                name = _clean(tag.get("name"))
                if name:
                    themes_for_title.add(name)
        for theme in themes_for_title:
            key = theme.casefold()
            theme_labels.setdefault(key, theme)
            theme_weights[key] += 21 - rank
            theme_support[key] += 1

    if len(anime) < 5:
        raise ValueError("At least five valid anime entries are needed")
    themes = [
        {"name": theme_labels[key], "score": score, "support": theme_support[key]}
        for key, score in theme_weights.items()
        if theme_support[key] >= 2
    ]
    themes.sort(key=lambda item: (-item["score"], -item["support"], item["name"].casefold()))
    week = f"{as_of.isocalendar().year}-W{as_of.isocalendar().week:02d}"
    return {"week": week, "as_of": as_of.isoformat(), "source": source, "anime": anime, "themes": themes[:10]}


def update_history(history: list[dict], snapshot: dict) -> list[dict]:
    """Replace a rerun of the same week and retain twelve compact snapshots."""
    retained = [week for week in history if week["week"] != snapshot["week"]]
    retained.append(snapshot)
    retained.sort(key=lambda week: week["week"])
    return retained[-MAX_WEEKS:]


def render_report(snapshot: dict, previous: dict | None) -> str:
    source_label = "[AniList trending anime](https://anilist.co/search/anime/trending)" if snapshot["source"] == "AniList" else "fictional demo fixture"
    lines = [
        f"# RIFTLINE Radar · {snapshot['week']}",
        "",
        f"Collected {snapshot['as_of']} · {source_label} · deterministic, no AI.",
        "",
        "## Anime signals",
        "",
        "| Rank | Title | Score | Change |",
        "| ---: | --- | ---: | --- |",
    ]
    for item in snapshot["anime"][:10]:
        movement = item["movement"]
        change = "baseline" if previous is None else "new" if movement is None else f"{movement:+d}" if movement else "0"
        title = _escape(item["title"])
        title_cell = f"[{title}]({item['url']})" if snapshot["source"] == "AniList" else title
        lines.append(f"| {item['rank']} | {title_cell} | {item['score']} | {change} |")
    lines.extend(["", "## Recurring themes", "", "| Theme | Signal | Titles |", "| --- | ---: | ---: |"])
    for item in snapshot["themes"][:8]:
        lines.append(f"| {_escape(item['name'])} | {item['score']} | {item['support']} |")
    if not snapshot["themes"]:
        lines.append("| No theme repeated across two entries | — | — |")
    lines.extend([
        "",
        "Score = rank points (100 for #1, then −5 per place) + twice the change in rank, capped at ±20; final range 0–100.",
        "Theme signal = sum of (21 − rank) across titles sharing a genre or high-relevance, non-spoiler tag; at least two titles required.",
        "A first run is a baseline. Activity signals are neither merchandise demand nor permission to use franchise art.",
        "Gaming and tabletop sources are not yet included.",
        "",
    ])
    return "\n".join(lines)
