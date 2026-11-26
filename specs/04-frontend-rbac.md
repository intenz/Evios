# Spec 04: Frontend Role-Aware UI & Route Guards

## Goal
Build a clean React + TypeScript + Vite frontend that reflects backend access rules, guards routes sensibly on direct navigation, and lets reviewers exercise all three roles.

## Auth & API Client (`frontend/src/api/`, `frontend/src/context/AuthContext.tsx`)
- Stores JWT in `localStorage`, attaches `Authorization: Bearer <token>` on API calls.
- On `401 Unauthorized` response from any endpoint, clears token and redirects to `/login`.
- `AuthContext` loads `/api/v1/users/me` on startup and after login, exposing `user` (`id`, `email`, `full_name`, `role`, `is_active`, `is_superuser`), `login`, `logout`, `refreshUser`.

## Routing & Guards (`frontend/src/App.tsx`, `frontend/src/components/RoleGuard.tsx`)
- `/login`: Public login page (includes clearly labeled demo credentials for Admin, Manager, and Member).
- Protected layout (redirects to `/login` if unauthenticated):
  - `/profile` (default/home): Accessible to `admin`, `manager`, `member`. Edit `full_name`, `email`, and password; displays role badge.
  - `/items`: Accessible to `admin`, `manager`, `member`. Create, view, delete items.
  - `/users`: Accessible to `admin` and `manager`. Direct navigation by `member` renders a clean `403 Access Denied` page.
    - `admin` sees Create User form, Edit Role/Active Status modal/inline controls, and Delete button.
    - `manager` sees read-only Users table (no create/edit/delete controls).
  - `/metrics`: Accessible to `admin` and `manager`. Direct navigation by `member` renders `403 Access Denied`. Displays stub metrics cards from `/api/v1/metrics/`.

## Acceptance Criteria
- Sidebar navigation only shows links permitted for `user.role`.
- Direct URL navigation to `/users` or `/metrics` as `member` displays `403 Access Denied` without crashing or leaking data.
- `npm run build` and TypeScript type-checking (`tsc --noEmit`) pass with zero errors.
