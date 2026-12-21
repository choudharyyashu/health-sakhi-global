---
name: feature-development
description: >-
  End-to-end feature implementation workflow across React, Express, and MariaDB
  for Health Orbit Pro™. Use when building a new screen, workflow, or full-stack
  capability while preserving existing RAG, auth, and 6-language behavior.
---

# Feature Development Skill

1. **Check Existing Patterns:** Review `docs/ARCHITECTURE.md`, `docs/API.md`, and `docs/BUSINESS_RULES.md` before adding routes, tables, or components.
2. **Database First:** If new columns/tables are needed, add idempotent `CREATE TABLE IF NOT EXISTS` / `ALTER TABLE` logic in `backend/scripts/migrate_*.js` (with dry-run support) and `ensure*Table()` helpers.
3. **Backend Route:** Implement in `backend/routes/*.js` with input validation, rate limiting if public, and `requireAdminAccess` / `requirePortalUser` if protected.
4. **Frontend Integration:** Wire UI actions via `apiUrl()` (`frontend/src/config/api.js`), handle loading/empty/error states honestly, and add 6-language keys (`EN`, `HI`, `MR`, `GU`, `BN`, `AR`) in `frontend/src/i18n/translations.js`.
5. **Verify:** Run `node --check`, relevant backend tests, and `cd frontend; npm run build`.
