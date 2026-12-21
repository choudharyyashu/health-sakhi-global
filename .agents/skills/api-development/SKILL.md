---
name: api-development
description: >-
  Express REST API development workflow for Health Orbit Pro™. Use when adding
  or updating endpoints in backend/routes/ with mysql2, multer, auth middleware,
  and consistent JSON error handling.
---

# API Development Skill

1. **Mount & Auth:** Register routers in `backend/server.js`; enforce `requireAdminAccess` for admin endpoints, `requireRealAuth` for JWT endpoints, and `requirePortalUser` for patient portal endpoints.
2. **Validation & Limits:** Validate request params/body upfront, return `400`/`401`/`403`/`404`/`422` accurately, and never expose stack traces, password hashes, or API keys.
3. **Database Queries:** Use parameterized queries (`?` placeholders) via `pool.query()` or transactions (`pool.getConnection()` + `beginTransaction()` / `commit()` / `rollback()`).
4. **File Uploads:** Use `multer` with strict extension/MIME allowlists and size caps; clean up temporary files in `finally` blocks.
5. **Verify:** Run `node --check` on modified route/service files and smoke-test HTTP status codes.
