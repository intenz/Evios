# Spec 08: Code Review & Deduplication Refactor

## Goal
Eliminate repeated lookup, permission, and error-handling logic across backend and frontend.

## Changes
- `backend/app/api/routes/users.py`: Extracted `_get_user_or_404` and unified self-demotion guard.
- `frontend/src/api/client.ts`: Exported shared `getErrorMessage(err, fallback)` helper.
- `frontend/src/pages/UsersPage.tsx`: Unified `handleRoleChange` and `handleToggleActive` into `mutateUser` helper.

## Acceptance Criteria
- All 6 backend `pytest` tests and frontend `npm run build` pass without regressions.
