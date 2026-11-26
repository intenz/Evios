# Spec 06: Remove Demo Credentials from Login UI

## Goal
Ensure the login page reflects a production-ready application without hardcoded credentials or quick-fill demo buttons.

## Changes
- `frontend/src/pages/LoginPage.tsx`:
  - Removed `DEMO_ACCOUNTS`, `handleQuickFill`, and the "Demo Credentials" section.
  - Kept seeded accounts in backend `initial_data.py` and documented in `README.md` for local reviewer testing.

## Acceptance Criteria
- Login page renders only standard Email and Password inputs and Sign In button.
- `npm run build` passes cleanly.
