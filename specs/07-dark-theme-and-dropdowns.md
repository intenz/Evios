# Spec 07: Dark Theme & Custom Dropdown Styling

## Goal
Replace the generic light theme with a cohesive midnight dark theme and properly styled `<select>` dropdowns.

## Changes
- `frontend/src/index.css`:
  - Added `color-scheme: dark` and midnight slate + indigo/cyan palette.
  - Styled `<select>` controls with `appearance: none`, custom inline SVG chevron, hover/focus rings, dark `<option>` styling, and `.select-inline` for table cells.
- `frontend/src/pages/UsersPage.tsx`:
  - Applied `.select-inline` and consistent capitalized role labels (`Member`, `Manager`, `Admin`).

## Acceptance Criteria
- All pages render cleanly in dark mode with legible contrast and styled dropdowns.
- `npm run build` passes cleanly.
