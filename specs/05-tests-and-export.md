# Spec 05: Security Tests, Local Verification & AI Conversation Export

## Goal
Verify all security-critical behavior with focused automated tests, validate local execution, and export the complete raw AI conversation history.

## Automated Tests (`backend/tests/`)
- Use SQLite/PostgreSQL test fixture with `TestClient` (and Alembic migration test).
- Focused test cases:
  1. **Role Matrix on Users**:
     - `admin` can list, create, update role/status, and delete users.
     - `manager` can list/view users (`200`), but gets `403` on create, update, and delete.
     - `member` gets `403` on list/view/create/update/delete users.
  2. **Role Matrix on Metrics**:
     - `admin` and `manager` get `200` on `GET /api/v1/metrics/`.
     - `member` gets `403`.
  3. **Self-Profile & Privilege Escalation Prevention**:
     - All roles can `GET /users/me` and `PATCH /users/me` (`full_name`/`email`).
     - Sending `role` or `is_superuser` in `PATCH /users/me` cannot escalate privileges.
  4. **Session Invalidation on Access/Status Change**:
     - User logs in and gets a valid JWT.
     - Admin changes user's `role` (e.g., `manager` → `member`) or sets `is_active=False`.
     - Subsequent request with the old JWT immediately fails (`401`).
     - If re-logged in after role downgrade, new JWT enforces `member` restrictions (`403` on `/users/` and `/metrics/`).
  5. **Migration Safety**:
     - Upgrade to `0001`, insert legacy users (`is_superuser=True` and `is_superuser=False`), upgrade to `head` (`0002`), verify `admin` and `member` roles and `token_version=1` are populated without data loss.

## Verification & Submission Prep
- Run `pytest` and verify all tests pass.
- Run `npm run build` (and `tsc --noEmit`) in `frontend/`.
- Export complete raw AI conversation transcript from `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (and/or `transcript_full.jsonl`) into `ai-conversations/`, checking and redacting any secrets if present.
- Commit clean, logical git history.
