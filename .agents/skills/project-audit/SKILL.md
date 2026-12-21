---
name: project-audit
description: >-
  Read-only repository audit workflow for Health Orbit Pro™. Use when asked to
  inspect frontend-to-backend connections, database schemas, auth boundaries, or
  external provider readiness without modifying project files.
---

# Project Audit Skill

1. **Enforce Read-Only Scope:** Do not edit files, run `--apply` migrations, or alter `.env`.
2. **Inspect Frontend:** Trace routes in `frontend/src/App.jsx`, contexts (`AuthContext.jsx`, `RealAuthContext.jsx`, `LanguageContext.jsx`), services (`userPortalStorage.js`, `realGoogleAuth.js`), and `frontend/src/admin/store/adminStore.js` for `fetch`, `localStorage`, and simulated handlers.
3. **Inspect Backend:** Map mounted routers in `backend/server.js`, middleware in `backend/middleware/`, and SQL/service logic in `backend/routes/` and `backend/services/`.
4. **Inspect Database:** Run dry-run checks (`cd backend; node scripts/migrate_rag_knowledge_base.js; node scripts/migrate_real_auth.js`) and `SHOW TABLES` / `SHOW COLUMNS` queries.
5. **Report:** Classify every action (Connected / Partial / Local-only / Missing) and distinguish missing code from unconfigured external credentials.
