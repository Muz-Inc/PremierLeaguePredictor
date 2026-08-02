import json
import os
import sqlite3
from datetime import datetime
from pathlib import Path

DB_PATH = Path(os.environ.get("DB_PATH", Path(__file__).parent / "predictions.db"))


def get_db_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def now_iso() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


def serialize_json(value) -> str:
    return json.dumps(value)


def deserialize_json(value):
    if not value:
        return []
    return json.loads(value)


def initialize_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL UNIQUE,
            display_name TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            position INTEGER NOT NULL,
            team_name TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
        """
    )

    conn.commit()
    ensure_users_display_name_column(conn)
    ensure_additional_tables(conn)
    conn.close()
    seed_standings_data()


def seed_standings_data():
    """Fetch and store official standings from Football-Data.org if not already present."""
    from dotenv import load_dotenv

    load_dotenv(Path(__file__).resolve().parent / ".env")
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM actual_standings LIMIT 1;")
    row = cursor.fetchone()
    conn.close()

    if row and row[0] > 0:
        return  # Standings already seeded

    try:
        from services import standings as standings_service
        standings_list = standings_service.fetch_actual_standings("2026/27")
        save_actual_standings("2026/27", standings_list)
        print("Successfully seeded standings from Football-Data.org")
    except Exception as e:
        print(f"Warning: Could not seed standings from Football-Data.org: {e}")


def ensure_users_display_name_column(conn: sqlite3.Connection):
    cursor = conn.cursor()
    cursor.execute("PRAGMA table_info(users);")
    columns = [row[1] for row in cursor.fetchall()]
    if "display_name" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN display_name TEXT;")
        conn.commit()


def ensure_additional_tables(conn: sqlite3.Connection):
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS predictions_json (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL UNIQUE,
            predictions TEXT NOT NULL,
            submitted_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS actual_standings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            season TEXT NOT NULL,
            standings TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS user_scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL UNIQUE,
            total_score INTEGER NOT NULL,
            exact_matches INTEGER NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
        """
    )
    conn.commit()


def create_user_if_needed(user_id: str, display_name: str, conn: sqlite3.Connection):
    cursor = conn.cursor()
    cursor.execute(
        "INSERT OR IGNORE INTO users (user_id, display_name) VALUES (?, ?);",
        (user_id, display_name),
    )
    if display_name:
        cursor.execute(
            "UPDATE users SET display_name = ? WHERE user_id = ? AND (display_name IS NULL OR display_name != ?);",
            (display_name, user_id, display_name),
        )
    conn.commit()


def save_predictions_for_user(user_id: str, predictions: list[str], display_name: str = ""):
    if len(predictions) != 20:
        raise ValueError("Predictions list must contain exactly 20 team names.")

    conn = get_db_connection()
    cursor = conn.cursor()

    create_user_if_needed(user_id, display_name, conn)
    cursor.execute("DELETE FROM predictions WHERE user_id = ?;", (user_id,))
    for position, team_name in enumerate(predictions, start=1):
        cursor.execute(
            "INSERT INTO predictions (user_id, position, team_name) VALUES (?, ?, ?);",
            (user_id, position, team_name),
        )

    now = now_iso()
    serialized = serialize_json(predictions)
    cursor.execute("SELECT id FROM predictions_json WHERE user_id = ?;", (user_id,))
    if cursor.fetchone():
        cursor.execute(
            "UPDATE predictions_json SET predictions = ?, updated_at = ? WHERE user_id = ?;",
            (serialized, now, user_id),
        )
    else:
        cursor.execute(
            "INSERT INTO predictions_json (user_id, predictions, submitted_at, updated_at) VALUES (?, ?, ?, ?);",
            (user_id, serialized, now, now),
        )

    conn.commit()
    conn.close()


def get_predictions_for_user(user_id: str) -> list[str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT team_name FROM predictions WHERE user_id = ? ORDER BY position ASC;",
        (user_id,),
    )
    rows = cursor.fetchall()
    conn.close()
    return [row["team_name"] for row in rows]


def get_user_predictions_array(user_id: str) -> list[str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT predictions FROM predictions_json WHERE user_id = ?;", (user_id,))
    row = cursor.fetchone()
    conn.close()

    if row and row["predictions"]:
        return deserialize_json(row["predictions"])

    return get_predictions_for_user(user_id)


def get_all_user_ids_with_predictions() -> list[str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT user_id FROM predictions_json UNION SELECT DISTINCT user_id FROM predictions;"
    )
    rows = cursor.fetchall()
    conn.close()
    return [row["user_id"] for row in rows]


def get_all_users():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT user_id, COALESCE(display_name, '') as display_name FROM users ORDER BY created_at ASC;")
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "user_id": row["user_id"],
            "display_name": row["display_name"] or row["user_id"],
        }
        for row in rows
    ]


def save_actual_standings(season: str, standings: list[str]):
    if len(standings) != 20:
        raise ValueError("Standings list must contain exactly 20 team names.")

    conn = get_db_connection()
    cursor = conn.cursor()
    now = now_iso()
    cursor.execute(
        "INSERT INTO actual_standings (season, standings, updated_at) VALUES (?, ?, ?);",
        (season, serialize_json(standings), now),
    )
    conn.commit()
    conn.close()


def get_latest_actual_standings() -> dict | None:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT season, standings, updated_at FROM actual_standings ORDER BY updated_at DESC LIMIT 1;"
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    return {
        "season": row["season"],
        "standings": deserialize_json(row["standings"]),
        "updated_at": row["updated_at"],
    }


def upsert_user_score(user_id: str, total_score: int, exact_matches: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    now = now_iso()
    cursor.execute(
        "INSERT INTO user_scores (user_id, total_score, exact_matches, updated_at) VALUES (?, ?, ?, ?)"
        " ON CONFLICT(user_id) DO UPDATE SET total_score = excluded.total_score, exact_matches = excluded.exact_matches, updated_at = excluded.updated_at;",
        (user_id, total_score, exact_matches, now),
    )
    conn.commit()
    conn.close()


def get_user_score(user_id: str) -> dict | None:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT u.user_id, COALESCE(u.display_name, u.user_id) AS display_name, s.total_score, s.exact_matches, s.updated_at "
        "FROM user_scores s "
        "LEFT JOIN users u ON u.user_id = s.user_id "
        "WHERE s.user_id = ?;",
        (user_id,),
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    return {
        "user_id": row["user_id"],
        "display_name": row["display_name"],
        "total_score": row["total_score"],
        "exact_matches": row["exact_matches"],
        "updated_at": row["updated_at"],
    }


def get_leaderboard(limit: int = 50) -> list[dict]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT u.user_id, COALESCE(u.display_name, u.user_id) AS display_name, s.total_score, s.exact_matches, s.updated_at "
        "FROM user_scores s "
        "LEFT JOIN users u ON u.user_id = s.user_id "
        "ORDER BY s.total_score ASC, s.exact_matches DESC "
        "LIMIT ?;",
        (limit,),
    )
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "user_id": row["user_id"],
            "display_name": row["display_name"],
            "total_score": row["total_score"],
            "exact_matches": row["exact_matches"],
            "updated_at": row["updated_at"],
        }
        for row in rows
    ]


def seed_test_user_data():
    dummy_user_id = "test-user@example.com"
    dummy_display_name = "Test User"
    dummy_predictions = [
        "Manchester City",
        "Arsenal",
        "Liverpool",
        "Manchester United",
        "Newcastle United",
        "Chelsea",
        "Tottenham Hotspur",
        "Aston Villa",
        "Brighton & Hove Albion",
        "West Ham United",
        "Everton",
        "Brentford",
        "Wolverhampton Wanderers",
        "Crystal Palace",
        "AFC Bournemouth",
        "Fulham",
        "Leeds United",
        "Nottingham Forest",
        "AFC Wimbledon",
        "Coventry City",
    ]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT display_name FROM users WHERE user_id = ? LIMIT 1;", (dummy_user_id,))
    row = cursor.fetchone()
    conn.close()

    if row is None or not row["display_name"]:
        save_predictions_for_user(dummy_user_id, dummy_predictions, dummy_display_name)


def delete_seeded_test_data():
    """Remove legacy seeded dummy data from all related tables."""
    dummy_user_id = "test-user@example.com"

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM user_scores WHERE user_id = ?;", (dummy_user_id,))
    cursor.execute("DELETE FROM predictions_json WHERE user_id = ?;", (dummy_user_id,))
    cursor.execute("DELETE FROM predictions WHERE user_id = ?;", (dummy_user_id,))
    cursor.execute("DELETE FROM users WHERE user_id = ?;", (dummy_user_id,))
    conn.commit()
    conn.close()


def get_predictions_for_user(user_id: str) -> list[str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT team_name FROM predictions WHERE user_id = ? ORDER BY position ASC;",
        (user_id,),
    )
    rows = cursor.fetchall()
    conn.close()
    return [row["team_name"] for row in rows]


def get_all_users() -> list[dict]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT user_id, COALESCE(display_name, '') as display_name FROM users ORDER BY created_at ASC;")
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "user_id": row["user_id"],
            "display_name": row["display_name"] or row["user_id"],
        }
        for row in rows
    ]
