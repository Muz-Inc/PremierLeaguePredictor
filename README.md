# Premier League Predictor 26/27

Private web app for a group of friends to predict the 2026/27 Premier League final standings and compete on a live leaderboard.

## What It Does

- Authenticated users submit one full predicted table (20 teams in order)
- Predictions are scored against live standings from Football-Data.org
- Leaderboard updates automatically as standings change
- Predictions lock at kickoff and cannot be edited after the deadline

## Stack

- Frontend: React 19, Vite, Tailwind CSS, Clerk
- Backend: FastAPI, SQLite, APScheduler
- Auth: Clerk JWT verification in backend endpoints
- Infra: Docker Compose, nginx (SPA + `/api` reverse proxy), optional Cloudflare Tunnel

## Architecture

`docker-compose.yml` runs three services:

- `frontend` (nginx): serves the built SPA on `http://localhost:8090` and proxies `/api/*` to backend
- `backend` (FastAPI): serves API/docs on `http://localhost:8100`
- `cloudflared` (optional): dials out to Cloudflare Zero Trust using `CF_TUNNEL_TOKEN`

The SQLite DB is persisted in the named Docker volume `db_data`.

## Scoring Rules

- Total score: sum of `abs(predicted_position - actual_position)` across all 20 teams
- Lower score is better
- Tiebreaker: more exact matches (teams in the exact correct position)

Example: predicting Arsenal 1st and actual is 3rd adds `2` points.

## Automatic Updates

On backend startup:

1. DB tables are initialized
2. Standings are fetched and stored
3. Scores are recalculated

Then scheduled jobs run:

- Every 60 minutes: refresh standings + recalculate scores
- Every 30 minutes: recalculate scores

## Environment Variables

Copy `.env.example` to `.env` at repo root and fill values:

```bash
cp .env.example .env
```

Required/expected keys:

- `FOOTBALL_DATA_API_KEY`: Football-Data.org API key
- `VITE_CLERK_PUBLISHABLE_KEY`: Clerk frontend publishable key
- `VITE_API_BASE_URL`: Browser API base URL (default `/api` for nginx proxy)
- `CF_TUNNEL_TOKEN`: Cloudflare tunnel token (only needed if using `cloudflared`)

## Run With Docker (Recommended)

```bash
docker compose up --build
```

Endpoints:

- App: `http://localhost:8090`
- API Docs: `http://localhost:8100/docs`

Notes:

- Keep `VITE_API_BASE_URL=/api` when using the included nginx proxy setup
- If you expose backend directly to browsers, set `VITE_API_BASE_URL` before build because Vite embeds it at build time

## Run Without Docker

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

For local frontend dev without nginx proxy, set `VITE_API_BASE_URL=http://localhost:8000` in `frontend/.env.local`.

## Main API Routes

- `POST /predictions`
- `GET /predictions`
- `GET /users`
- `GET /users/{user_id}/predictions`
- `GET /leaderboard`
- `GET /standings`
- `GET /users/me/score`
- `POST /admin/recalculate-scores`
- `POST /admin/update-standings`

## Remaining Work

- Add frontend admin controls for manual standings/score jobs
- Improve backend error messages and observability around external API failures
- Add historical score snapshots per gameweek
- Add automated tests for scheduler behavior and scoring edge cases

