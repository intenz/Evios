# Spec 00: Git Setup & AI Conversation Tracking

## Goal
Ensure the workspace is under Git version control from the beginning and that the complete raw AI coding conversation export is tracked under `ai-conversations/` as required by `TASK.md`.

## Deliverables
- Git repository initialized in `/Users/hnativ/Projects/evios` with `main` branch.
- `ai-conversations/` directory created to store the complete raw export of every AI coding conversation used for the task.
- Export script or documented step to copy the raw conversation transcript (`transcript.jsonl` / `transcript_full.jsonl`), redact any secrets if present, and mark any redactions clearly.
- Logical commit history across all implementation steps.

## Acceptance Criteria
- `git status` and `git log` show clean, incremental commits.
- `ai-conversations/` contains the complete raw AI conversation export (updated at the end of the task before final commit).
