"""Single-request AniList adapter for public anime trend signals."""

from __future__ import annotations

import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


ENDPOINT = "https://graphql.anilist.co"
QUERY = """
query WeeklyRadar($count: Int!) {
  Page(page: 1, perPage: $count) {
    media(type: ANIME, isAdult: false, sort: TRENDING_DESC) {
      id
      title { english romaji }
      trending
      popularity
      siteUrl
      genres
      tags { name rank isGeneralSpoiler isMediaSpoiler isAdult }
    }
  }
}
"""


def fetch_top_anime(count: int = 20) -> list[dict]:
    """Fetch one small page. No authentication or bulk collection."""
    if not 1 <= count <= 25:
        raise ValueError("count must be between 1 and 25")
    body = json.dumps({"query": QUERY, "variables": {"count": count}}).encode("utf-8")
    request = Request(
        ENDPOINT,
        data=body,
        headers={
            "Accept": "application/json",
            "Content-Type": "application/json",
            "User-Agent": "RIFTLINE-private-trend-radar/0.1",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=20) as response:
            payload = json.load(response)
    except (HTTPError, URLError, TimeoutError) as exc:
        raise RuntimeError(f"AniList request failed: {exc}") from exc
    if payload.get("errors"):
        raise RuntimeError(f"AniList GraphQL error: {payload['errors']}")
    media = payload.get("data", {}).get("Page", {}).get("media")
    if not isinstance(media, list) or len(media) < 5:
        raise RuntimeError("AniList returned too few media entries; previous report kept")
    return media
