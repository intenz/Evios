# Spec 03: Backend Auth, Session Invalidation & Role Authorization

## Goal
Implement JWT authentication, immediate session invalidation on access/status changes, role-based endpoint authorization, and idempotent seeding for all three roles.

## Auth & Session Invalidation (`backend/app/core/security.py`, `backend/app/api/deps.py`)
- JWT payload includes `sub` (user UUID), `exp`, and `tv` (`user.token_version`).
- `get_current_user` dependency:
  - Decodes JWT, extracts `sub` and `tv`.
  - Queries `User` from DB.
  - Rejects with `401` if user not found or `tv != user.token_version`.
  - Rejects with `400`/`403` if `not user.is_active`.
- Role helper dependency: `require_roles(*roles: UserRole)` returns `403 Forbidden` if `current_user.role not in roles`.

## Endpoints (`backend/app/api/routes/`)
- **Login (`/api/v1/login/access-token`)**: Returns `Token(access_token, token_type="bearer")`. Rejects inactive users.
- **Profile (`/api/v1/users/me`)**:
  - `GET /users/me`: All active roles (`admin`, `manager`, `member`). Returns `UserPublic` including `role`, `is_superuser`, `is_active`.
  - `PATCH /users/me`: All active roles can update own `full_name` and `email` (never `role`, `is_superuser`, or `is_active`).
  - `PATCH /users/me/password`: All active roles can update own password after verifying current password.
- **User Management (`/api/v1/users/`)**:
  - `GET /users/` and `GET /users/{user_id}`: `admin` and `manager` only (`member` → `403`).
  - `POST /users/`: `admin` only (`manager`/`member` → `403`). Syncs `is_superuser = (role == UserRole.ADMIN)`.
  - `PATCH /users/{user_id}`: `admin` only (`manager`/`member` → `403`). Syncs `role` and `is_superuser`. If `role`, `is_superuser`, or `is_active` changes, increments `token_version`. Prevents admin from demoting or deactivating themselves.
  - `DELETE /users/{user_id}`: `admin` only (`manager`/`member` → `403`). Prevents admin from deleting themselves.
- **Metrics (`/api/v1/metrics/`)**:
  - `GET /metrics/`: `admin` and `manager` only (`member` → `403`). Returns stub summary (`total_users`, `active_users`, `users_by_role`, `total_items`).
- **Items (`/api/v1/items/`)**:
  - Existing CRUD behavior preserved for all authenticated users (own items; `admin` can access/manage all items).

## Local Seeding (`backend/app/initial_data.py`)
- Idempotently creates 3 demo accounts if they don't exist:
  - Admin: `admin@example.com`
  - Manager: `manager@example.com`
  - Member: `member@example.com`

## Acceptance Criteria
- Backend enforces all role rules independently of the frontend.
- Changing a user's `role` or `is_active` immediately invalidates their existing JWT on the next request.
