---
trigger: model_decision
description: Apply when adding or modifying Express routes, auth middleware, user management, or MariaDB schema/migrations in backend/.
---

# Backend API, Auth & MariaDB Rules

1. **Authorization:** Protect all admin routes with `requireAdminAccess` (`backend/middleware/realAuthMiddleware.js`) and portal routes with `requirePortalUser`. Never rely solely on frontend `localStorage` checks.
2. **Registration Safety:** Public registration (`/api/auth/register`, `/api/real-auth/register`) must hardcode the standard user role (`User` / `user`).
3. **Idempotent Migrations:** Place schema changes in idempotent scripts under `backend/scripts/migrate_*.js` supporting dry-run by default and `--apply` for execution. Never drop or truncate tables.
4. **Syntax & Test Verification:** Run `node --check` on modified backend files and execute relevant `backend/scripts/test_*.js` scripts.
