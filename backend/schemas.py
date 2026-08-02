from pydantic import BaseModel
from typing import List, Optional


class PredictionsPayload(BaseModel):
    predictions: List[str]
    display_name: Optional[str] = None


class PredictionsResponse(BaseModel):
    user_id: str
    predictions: List[str]


class LeaderboardEntry(BaseModel):
    user_id: str
    display_name: str
    total_score: int
    exact_matches: int
    updated_at: str


class StandingsResponse(BaseModel):
    season: str
    standings: list[str]
    updated_at: str


class ScoreBreakdownItem(BaseModel):
    team: str
    predicted_position: int
    actual_position: Optional[int]
    difference: int
    exact_match: bool


class ScoreResponse(BaseModel):
    user_id: str
    display_name: str
    total_score: int
    exact_matches: int
    updated_at: str
    breakdown: List[ScoreBreakdownItem]
