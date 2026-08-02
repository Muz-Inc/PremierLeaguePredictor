import os
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler

import auth
import database
import schemas
from services import scoring
from services import standings as standings_service

app = FastAPI(
    title="Premier League Predictor API",
    description="Backend API for storing and retrieving user Premier League predictions.",
    version="1.0.0",
)

scheduler = BackgroundScheduler()
ADMIN_SECRET = "supersecret-admin-token"

allowed_origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


CURRENT_SEASON = "2026"  # update each season
DEFAULT_PREDICTIONS_LOCK_DEADLINE = datetime(2026, 8, 21, 19, 0, 0, tzinfo=timezone.utc)


def get_predictions_deadline() -> datetime:
    deadline_override = os.environ.get("PREDICTIONS_LOCK_DEADLINE")
    if deadline_override:
        try:
            return datetime.fromisoformat(deadline_override.replace("Z", "+00:00"))
        except ValueError:
            pass

    frontend_constants_path = Path(__file__).resolve().parent.parent / "frontend" / "src" / "constants" / "teams.js"
    if frontend_constants_path.exists():
        try:
            contents = frontend_constants_path.read_text(encoding="utf-8")
            match = re.search(r"KICKOFF_DEADLINE\s*=\s*new Date\((.+?)\)", contents)
            if match:
                expr = match.group(1).strip()
                if (expr.startswith('"') and expr.endswith('"')) or (expr.startswith("'") and expr.endswith("'")):
                    value = expr[1:-1]
                    return datetime.fromisoformat(value.replace("Z", "+00:00"))
        except Exception:
            pass

    return DEFAULT_PREDICTIONS_LOCK_DEADLINE


def is_predictions_locked() -> bool:
    return datetime.now(timezone.utc) >= get_predictions_deadline()


@app.on_event("startup")
def startup_event():
    database.initialize_db()
    refresh_standings()
    recalculate_all_user_scores()
    scheduler.add_job(recalculate_all_user_scores, "interval", minutes=30, next_run_time=None)
    scheduler.add_job(refresh_standings, "interval", hours=1, next_run_time=None)
    scheduler.start()


def recalculate_all_user_scores() -> None:
    actual = database.get_latest_actual_standings()
    if not actual:
        return

    standings = actual["standings"]
    user_ids = database.get_all_user_ids_with_predictions()
    for user_id in user_ids:
        predictions = database.get_user_predictions_array(user_id)
        if len(predictions) != 20:
            continue

        score_payload = scoring.calculate_user_score(predictions, standings)
        database.upsert_user_score(
            user_id=user_id,
            total_score=score_payload["total_score"],
            exact_matches=score_payload["exact_matches"],
        )


def refresh_standings() -> None:
    try:
        fetched = standings_service.fetch_actual_standings(CURRENT_SEASON)
        database.save_actual_standings(CURRENT_SEASON, fetched)
        recalculate_all_user_scores()
    except Exception as exc:
        print(f"Failed to refresh standings: {exc}")


@app.post("/predictions", response_model=schemas.PredictionsResponse)
def save_predictions(
    payload: schemas.PredictionsPayload,
    clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user),
):
    if not payload.predictions:
        raise HTTPException(status_code=400, detail="Predictions list cannot be empty")

    if len(payload.predictions) != 20:
        raise HTTPException(
            status_code=400,
            detail="Predictions list must contain exactly 20 team names in order",
        )

    if is_predictions_locked():
        raise HTTPException(status_code=403, detail="Predictions are locked")

    database.save_predictions_for_user(
        clerk_user.id,
        payload.predictions,
        payload.display_name or clerk_user.display_name or clerk_user.email or clerk_user.id,
    )

    actual = database.get_latest_actual_standings()
    if not actual:
        refresh_standings()

    recalculate_all_user_scores()
    return schemas.PredictionsResponse(user_id=clerk_user.id, predictions=payload.predictions)


@app.get("/predictions", response_model=schemas.PredictionsResponse)
def get_predictions(clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    saved_predictions = database.get_predictions_for_user(clerk_user.id)
    return schemas.PredictionsResponse(user_id=clerk_user.id, predictions=saved_predictions)


@app.get("/users")
def list_users(_clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    users = database.get_all_users()
    return {"users": users}


@app.get("/users/{target_user_id}/predictions", response_model=schemas.PredictionsResponse)
def get_user_predictions(
    target_user_id: str,
    _clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user),
):
    predictions = database.get_predictions_for_user(target_user_id)
    return schemas.PredictionsResponse(user_id=target_user_id, predictions=predictions)


@app.get("/leaderboard", response_model=list[schemas.LeaderboardEntry])
def get_leaderboard(clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    users = []
    try:
        users = database.get_all_users()
    except Exception:
        users = []

    if not any((u.get("id") or u.get("user_id")) == clerk_user.id for u in users):
        users.append(
            {
                "user_id": clerk_user.id,
                "display_name": clerk_user.display_name or clerk_user.email or clerk_user.id,
            }
        )

    entries = []
    for user in users:
        uid = user.get("id") or user.get("user_id")
        display_name = user.get("display_name") or user.get("username") or user.get("name") or uid
        score_data = None
        try:
            score_data = database.get_user_score(uid)
        except Exception:
            score_data = None

        entries.append(
            schemas.LeaderboardEntry(
                user_id=uid,
                display_name=display_name,
                total_score=score_data["total_score"] if score_data else 0,
                exact_matches=score_data["exact_matches"] if score_data else 0,
                updated_at=score_data["updated_at"] if score_data else "",
            )
        )

    return sorted(entries, key=lambda entry: (entry.total_score, -entry.exact_matches, entry.display_name))


@app.get("/standings", response_model=schemas.StandingsResponse)
def get_latest_standings(_clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    actual = database.get_latest_actual_standings()
    if not actual:
        raise HTTPException(status_code=404, detail="Standings not found")
    return actual


@app.get("/users/me/score", response_model=schemas.ScoreResponse)
def get_my_score(clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    score = database.get_user_score(clerk_user.id)
    if not score:
        raise HTTPException(status_code=404, detail="Score not found for user")

    actual = database.get_latest_actual_standings()
    breakdown = []
    if actual:
        user_predictions = database.get_user_predictions_array(clerk_user.id)
        score_details = scoring.calculate_user_score(user_predictions, actual["standings"])
        breakdown = score_details["breakdown"]

    return schemas.ScoreResponse(
        user_id=score["user_id"],
        display_name=score["display_name"],
        total_score=score["total_score"],
        exact_matches=score["exact_matches"],
        updated_at=score["updated_at"],
        breakdown=breakdown,
    )


@app.post("/admin/recalculate-scores")
def admin_recalculate_scores(admin_secret: str, _clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    if admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Invalid admin secret")
    recalculate_all_user_scores()
    return {"detail": "Recalculation started"}


@app.post("/admin/update-standings")
def admin_update_standings(season: str, admin_secret: str, _clerk_user: auth.ClerkUser = Depends(auth.require_clerk_user)):
    if admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Invalid admin secret")

    try:
        standings = standings_service.fetch_actual_standings(season)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to fetch standings: {exc}")

    database.save_actual_standings(season, standings)
    recalculate_all_user_scores()
    return {"detail": "Standings updated and scores recalculated", "season": season}
