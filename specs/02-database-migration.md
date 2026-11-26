# Spec 02: Database Models & Safe Production Migration

## Goal
Define SQLModel database tables and schemas for `User` (with role-aware access control and `is_superuser` compatibility) and `Item`, plus an Alembic migration safe for a populated production database.

## Schema & Models (`backend/app/models.py`)
- `UserRole(str, Enum)`: `ADMIN = "admin"`, `MANAGER = "manager"`, `MEMBER = "member"`.
- `User` table:
  - `id`: `uuid.UUID` (primary key, default `uuid4`)
  - `email`: `EmailStr` (unique, indexed, max 255)
  - `hashed_password`: `str`
  - `full_name`: `str | None` (max 255)
  - `is_active`: `bool` (default `True`)
  - `is_superuser`: `bool` (default `False`, kept synced with `role == UserRole.ADMIN`)
  - `role`: `UserRole` (non-null, default `UserRole.MEMBER`)
  - `token_version`: `int` (non-null, default `1`)
- `Item` table:
  - `id`: `uuid.UUID` (primary key, default `uuid4`)
  - `title`: `str` (min 1, max 255)
  - `description`: `str | None` (max 255)
  - `owner_id`: `uuid.UUID` (FK to `user.id`, `ondelete="CASCADE"`)

## Migration Strategy (`backend/app/alembic/versions/`)
1. `0001_initial_users_and_items.py`: Creates the legacy schema (`user` with `is_superuser`, without `role` or `token_version`, plus `item`).
2. `0002_add_user_role_and_token_version.py`:
   - Adds `role` (nullable initially) and `token_version` (`server_default="1"`, `nullable=False`) to `user`.
   - Backfills `role`: `UPDATE "user" SET role = CASE WHEN is_superuser IS TRUE THEN 'admin' ELSE 'member' END`.
   - Alters `role` to `nullable=False` with `server_default='member'`.
   - `downgrade()` drops `token_version` and `role`.

## Acceptance Criteria
- Running `alembic upgrade head` on a database populated with legacy `is_superuser=True` and `is_superuser=False` rows preserves all rows and maps them to `admin` and `member` with `token_version=1`.
- No unintended privilege escalation occurs during migration.
