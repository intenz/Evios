# Spec 01: Project Scaffolding

## Goal
Create a clean, runnable full-stack project structure from scratch in `/Users/hnativ/Projects/evios` with Docker Compose, backend (FastAPI + SQLModel + Alembic + Pytest), and frontend (React + TypeScript + Vite).

## Deliverables
- `.gitignore` (Python, Node, `.env`, `.venv`, build artifacts)
- `.env.example` (PostgreSQL, `SECRET_KEY`, seeded demo credentials, CORS)
- `docker-compose.yml` (`db` PostgreSQL 16, `backend` FastAPI, `frontend` Vite/Nginx)
- `backend/`:
  - `pyproject.toml` (FastAPI, SQLModel, Alembic, psycopg, PyJWT, pwdlib/passlib+bcrypt, pydantic-settings, pytest, httpx)
  - `app/main.py`, `app/core/config.py`, `app/core/db.py`
  - `alembic.ini`, `app/alembic/env.py`, `app/alembic/versions/`
- `frontend/`:
  - `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
  - `src/main.tsx`, `src/App.tsx`
- `README.md` with local setup, seeded demo accounts, and test commands.

## Acceptance Criteria
- `git status` is clean of unwanted files (`.venv`, `node_modules`, `.env`).
- Backend dependencies and frontend dependencies install cleanly.
- `docker compose config` validates without errors.
