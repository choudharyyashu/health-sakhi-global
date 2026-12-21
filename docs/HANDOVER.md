# Operations & Deployment Handover — Health Orbit Pro™

## 1. Current Local State
- **Backend (`backend/`):** All route/service/config files pass `node --check`. Local MariaDB `global_db` has all 16+ tables (`migrate_rag_knowledge_base.js` and `migrate_real_auth.js` applied, `documents.tags` and `documents.description` added).
- **Frontend (`frontend/`):** `npm run build` passes cleanly (`vite v6.4.6`, 2,189 modules).
- **Regression Suite Status:** 6 of 7 backend test scripts pass 100% (`test_clinical_card_parser`, `test_real_auth_security`, `test_p0_rag_security`, `test_platform_integration`, `test_rag_pipeline`, `test_master_rag_complete`). `test_scalable_rag_mariadb.js` passes 2/3 (fails on InnoDB FTS `postApprove.matchedCount >= 1`).

## 2. Production Deployment Checklist (Railway + Netlify)

### Railway Backend Environment Variables
- **Database:** `MYSQL_URL` or `DATABASE_URL` (or `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`)
- **Server & CORS:** `PORT`, `NODE_ENV=production`, `ALLOWED_ORIGINS=https://globalhealthai.netlify.app`
- **Auth & Security:** `REAL_AUTH_JWT_SECRET` (>= 32 random chars), `ADMIN_API_KEY` (optional fallback)
- **LLM (choose active provider):** `KIMI_API_KEY` + `KIMI_BASE_URL` + `KIMI_MODEL` (active Kimi Code or Moonshot key) OR `OPENAI_API_KEY`
- **Optional Providers:** `GOOGLE_CLIENT_ID`, `EMBEDDING_API_KEY` (+ `EMBEDDING_BASE_URL`, `EMBEDDING_MODEL`), `OCR_API_URL` + `OCR_API_KEY`, `STORAGE_BUCKET` + `STORAGE_ACCESS_KEY_ID` + `STORAGE_SECRET_ACCESS_KEY` + `STORAGE_ENDPOINT`

### Production Database Migrations (Run Once Against Production DB)
```powershell
cd backend
node scripts/migrate_rag_knowledge_base.js --apply
node scripts/migrate_real_auth.js --apply
```

### Netlify Frontend Environment Variables & Google OAuth
- Set `VITE_API_URL=<railway-backend-https-url>` and `VITE_GOOGLE_CLIENT_ID=<google-oauth-client-id>`.
- Add `https://globalhealthai.netlify.app` (and `http://localhost:5173` for dev) to **Authorized JavaScript Origins** in Google Cloud Console.

### Post-Deploy Smoke Tests
1. `GET /api/health` -> `200` with `dbConnected: true`.
2. `POST /api/real-auth/register` & `POST /api/real-auth/login` -> JWT returned; `GET /api/real-auth/admin/status` returns `403` for `user` and `200` for `admin`.
3. `GET /api/categories` -> returns seeded categories; Admin create/delete syncs to Landing & User Portal.
4. Admin Document Upload -> Approve -> `POST /api/chat` returns grounded response with `[Source: ...]` citation.
