# Implementation Plan: Role-Aware Access Control (Ender Turing Task)

## Overview

Build the FastAPI + SQLModel + PostgreSQL + React + TypeScript application from scratch (following the Full-Stack FastAPI Template architecture) with role-aware access control for three roles:

- **Admin (`admin`)**: Manage users and their access (create, view, update role/active status, delete), view metrics, manage own profile, and access existing features (Items).
- **Manager (`manager`)**: View users (read-only) and metrics, manage own profile, and access existing features (Items). Cannot create, edit, or delete users or change user access.
- **Member (`member`)**: Access and update their own profile, and access existing features (Items). Cannot view users or metrics.

## Key Architectural Decisions

1. **Role Model & `is_superuser` Compatibility**:
   - Add `role` column (`admin`, `manager`, `member`, non-null, default `member`) and `token_version` (`int`, default `1`) to `User`.
   - Keep `is_superuser` (`bool`) synchronized with `role == "admin"` for backward compatibility with existing code/data.
   - Alembic migration safely migrates existing populated databases: `is_superuser = true` → `role = 'admin'`, `is_superuser = false` → `role = 'member'`.
2. **Immediate Session & Access Enforcement**:
   - JWT access tokens include `sub` (user ID) and `tv` (`token_version`).
   - `get_current_user` loads the user from PostgreSQL on every request, checks `is_active` and `token_version == user.token_version`, and reads `user.role` from the database.
   - Any change to `role`, `is_superuser`, or `is_active` increments `token_version`, immediately invalidating existing sessions.
3. **Frontend Enforcement**:
   - Auth state comes from `/api/v1/users/me`.
   - Navigation hides unauthorized routes; direct navigation to unauthorized routes renders a sensible `403 Access Denied` view.
   - `401 Unauthorized` responses clear the local session and redirect to `/login`.

## Steps

| Step | Title | Status | Spec File |
| --- | --- | --- | --- |
| 0 | Git Setup & AI Conversation Tracking | Done | [specs/00-git-and-ai-tracking.md](specs/00-git-and-ai-tracking.md) |
| 1 | Project Scaffolding | Done | [specs/01-scaffolding.md](specs/01-scaffolding.md) |
| 2 | Database Models & Safe Production Migration | Done (Items model removed in Step 9) | [specs/02-database-migration.md](specs/02-database-migration.md) |
| 3 | Backend Auth, Session Invalidation & Role Authorization | Done (Items routes removed in Step 9) | [specs/03-backend-rbac.md](specs/03-backend-rbac.md) |
| 4 | Frontend Role-Aware UI & Route Guards | Done (Updated in Steps 6, 7, 9) | [specs/04-frontend-rbac.md](specs/04-frontend-rbac.md) |
| 5 | Security Tests, Local Verification & AI Conversation Export | Done | [specs/05-tests-and-export.md](specs/05-tests-and-export.md) |
| 6 | Remove Demo Credentials from Login UI | Done | [specs/06-remove-demo-credentials.md](specs/06-remove-demo-credentials.md) |
| 7 | Dark Theme & Custom Dropdown Styling | Done | [specs/07-dark-theme-and-dropdowns.md](specs/07-dark-theme-and-dropdowns.md) |
| 8 | Code Review & Deduplication Refactor | Done | [specs/08-refactor-deduplication.md](specs/08-refactor-deduplication.md) |
| 9 | Remove Out-of-Scope Items Feature & Verify Access | Done | [specs/09-remove-items-and-verify-access.md](specs/09-remove-items-and-verify-access.md) |
