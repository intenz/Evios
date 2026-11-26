# Spec 09: Remove Out-of-Scope Items Feature & Verify Access

## Goal
Keep the application strictly scoped to the requirements in `TASK.md` by removing the `Items` feature and verifying `Manager` and `Member` access to users.

## Changes
- Removed `backend/app/api/routes/items.py`, `frontend/src/pages/ItemsPage.tsx`, and `Item*` references from `models.py`, `api/main.py`, `metrics.py`, `alembic/env.py`, `App.tsx`, `Layout.tsx`, `types.ts`, `client.ts`, and `MetricsPage.tsx`.
- Verified user visibility rules:
  - **Admin**: Full user CRUD + metrics + own profile.
  - **Manager**: Read-only access to all users (`GET /users/`, `GET /users/{id}`) + metrics + own profile; no user mutations (`403`).
  - **Member**: Own profile only; `403` on users and metrics endpoints and routes.

## Acceptance Criteria
- Backend `pytest` suite (`6 passed`) and frontend `npm run build` pass.
- Docker Compose services rebuild and run cleanly.
