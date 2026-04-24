# Skill-Vault Orchestrator — Dashboard UI Kit

## Overview
Interactive hi-fi prototype of the Student Dashboard web app.

## Screens
1. **Goal Architect** — empty state, enter career goal, LLM generates roadmap
2. **Kanban Board** — task roadmap in Pending / In Progress / Verified columns
3. **List View** — alternative linear task list view
4. **Verification Portal** — submit proof URL, auditing state, verified state
5. **Integrity Badge Modal** — SHA-256 hash detail view

## Files
- `index.html` — entry point, mounts the full app
- `Sidebar.jsx` — fixed left nav
- `Header.jsx` — top bar with goal title + view toggle
- `GoalArchitect.jsx` — goal input + roadmap generator
- `KanbanBoard.jsx` — 3-column kanban
- `TaskCard.jsx` — reusable task card component
- `VerificationPortal.jsx` — URL submission + auditing + result
- `IntegrityBadge.jsx` — SHA-256 hash badge + modal

## Design Width
1280px (desktop-first)
