import os
from pathlib import Path
from typing import Any

import requests
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

FOOTBALL_DATA_BASE_URL = "https://api.football-data.org/v4"


def normalize_display_team_name(team_name: str) -> str:
    if not team_name:
        return ""
    cleaned = team_name.strip()
    if cleaned.endswith(" FC"):
        return cleaned[:-3].strip()
    return cleaned


def fetch_actual_standings_from_football_data(season: str) -> list[str]:
    api_key = os.environ.get("FOOTBALL_DATA_API_KEY")
    if not api_key:
        raise RuntimeError("FOOTBALL_DATA_API_KEY is not configured")

    season_candidates = []
    raw = season.strip()
    if raw:
        season_candidates.append(raw)
        season_candidates.append(raw.split("/")[0])

    seen = set()
    ordered_candidates = []
    for candidate in season_candidates:
        if candidate and candidate not in seen:
            ordered_candidates.append(candidate)
            seen.add(candidate)

    last_error: Exception | None = None
    for candidate in ordered_candidates:
        try:
            url = f"{FOOTBALL_DATA_BASE_URL}/competitions/PL/standings"
            params = {"season": candidate}
            headers = {"X-Auth-Token": api_key}
            response = requests.get(url, headers=headers, params=params, timeout=20)
            response.raise_for_status()
            data = response.json()

            standings = []
            preseason_table = False
            for item in data.get("standings", []):
                if item.get("type") != "TOTAL":
                    continue
                rows = item.get("table", [])
                preseason_table = bool(rows) and all((row.get("playedGames") or 0) == 0 for row in rows)
                for row in rows:
                    team = row.get("team", {}).get("name")
                    if team:
                        standings.append(normalize_display_team_name(team))
                break

            if preseason_table:
                standings = sorted(standings)

            if len(standings) == 20:
                return standings

            last_error = ValueError("Unable to extract 20 standings from the football-data response")
        except Exception as exc:
            last_error = exc

    if last_error is not None:
        raise last_error

    raise RuntimeError("Unable to fetch standings from Football-Data.org")


def fetch_actual_standings(season: str) -> list[str]:
    return fetch_actual_standings_from_football_data(season)
