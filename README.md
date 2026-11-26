# Role-Aware Access Control (Ender Turing Task)

Full-stack FastAPI + SQLModel + PostgreSQL + React + TypeScript application implementing three access levels:

- **Admin (`admin`)**: Manage users and their access, view metrics, manage own profile, and manage items.
- **Manager (`manager`)**: View users (read-only) and metrics, manage own profile, and manage own items. Cannot create, edit, or delete users or change user access.
- **Member (`member`)**: Access and update own profile, and manage own items.

## Quick Start (Docker Compose)

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API & OpenAPI docs: http://localhost:8000/docs

## Demo Accounts (Seeded Automatically)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `changethis123` |
| Manager | `manager@example.com` | `changethis123` |
| Member | `member@example.com` | `changethis123` |

## Local Development & Tests

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
pytest
```

### Frontend

```bash
cd frontend
npm install
npm run build
npm run dev
```

## Database Migrations

Migrations are managed with Alembic (`backend/app/alembic/versions/`):

1. `0001_initial_users_and_items`: Legacy schema using `is_superuser`.
2. `0002_add_user_role_and_token_version`: Safely adds `role` and `token_version` to a populated database, backfilling `is_superuser = true` → `admin` and `is_superuser = false` → `member` without unintended privilege changes.
