import re
from typing import Any


def _normalize_team_name(team_name: str) -> str:
    if not team_name:
        return ""
    normalized = re.sub(r"[^a-z0-9]+", " ", team_name.lower()).strip()
    normalized = re.sub(r"\b(fc|afc|cf)\b", "", normalized)
    normalized = re.sub(r"\s+", " ", normalized).strip()
    return normalized


def calculate_user_score(user_predictions: list[str], actual_standings: list[str]) -> dict[str, Any]:
    if len(user_predictions) != 20 or len(actual_standings) != 20:
        raise ValueError("Both user_predictions and actual_standings must contain exactly 20 entries.")

    normalized_actual_positions = {
        _normalize_team_name(team): idx + 1 for idx, team in enumerate(actual_standings)
    }
    total_score = 0
    exact_matches = 0
    breakdown: list[dict[str, Any]] = []

    for predicted_position, team in enumerate(user_predictions, start=1):
        normalized_team = _normalize_team_name(team)
        actual_position = normalized_actual_positions.get(normalized_team)
        if actual_position is None:
            difference = 20
        else:
            difference = abs(predicted_position - actual_position)

        is_exact = actual_position == predicted_position
        if is_exact:
            exact_matches += 1

        total_score += difference
        breakdown.append(
            {
                "team": team,
                "predicted_position": predicted_position,
                "actual_position": actual_position if actual_position is not None else -1,
                "difference": difference,
                "exact_match": is_exact,
            }
        )

    return {
        "total_score": total_score,
        "exact_matches": exact_matches,
        "breakdown": breakdown,
    }
