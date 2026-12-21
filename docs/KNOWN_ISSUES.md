# Known Issues & External Blockers — Health Orbit Pro™

## 1. Active External / Provider Blockers
1. **Kimi API `403` Entitlement Error:**
   - **Symptom:** Live Kimi requests (`/api/chat`, `POST /api/config/test-connection`, `POST /api/config/playground`) fail with `403 Your current subscription does not have access to Kimi Code right now`.
   - **Cause:** Account subscription entitlement on the configured `sk-kimi-***` key (`https://api.kimi.ai/coding/v1`, model `k2.8-preview`). Backend request format and endpoint are verified valid.
2. **Unconfigured Optional Providers in Local `.env`:**
   - `EMBEDDING_API_KEY` unset -> vector embeddings are skipped; retrieval uses MariaDB `FULLTEXT` + keyword ranking (`backfill_embeddings.js` reports `SKIPPED`).
   - `OCR_API_URL` / `OCR_API_KEY` unset -> scanned PDFs and image attachments (`/api/chat/attachment`) honestly return HTTP `422`.
   - `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_ENDPOINT` unset -> uploads use `local-ephemeral` disk (`backend/uploads/`), which does not persist across Railway container restarts.
   - `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID`, `REAL_AUTH_JWT_SECRET` unset -> Google Sign-In and `/api/real-auth/*` require these values before production use.

## 2. Known Local Test / Code Issues (Verified, Not Hidden)
1. **`test_scalable_rag_mariadb.js` Failure (`2/3` pass, `1` fail):**
   - Assertion `postApprove.matchedCount >= 1` fails when querying `'zymurgycardiac987'` via MariaDB 10.4 InnoDB `FULLTEXT` (`MATCH ... AGAINST`) immediately after approval, even with 1.5s polling.
2. **Remaining Copy Items Noted in Earlier Audit:**
   - Marathi (`mr`) strings in `config/demoVideos.js` and `translations.js` still contain `आरोग्य` / `वैद्यकीय`, and Gujarati (`gu`) subtitles/translations still use `ડૉ.` (left untouched pending explicit edit instruction).
   - `UserDashboard.jsx` still falls back to a guest `user@gmail.com` object when unauthenticated; `ThemeToggle.jsx` returns `null`; `AboutPage.jsx` is 0 bytes and unrouted.
   - `LoginPage.jsx` "Forgot Password?" shows a notice to contact an administrator because no SMTP/email provider is configured.
