# Project Tasks Tracker — Health Orbit Pro™

## Completed (Code Implemented & Locally Verified)
- [x] **DB & Migrations:** Applied `migrate_real_auth.js --apply` (`real_users`, `real_revoked_tokens`, `real_auth_rate_limits`); added `tags` & `description` columns on `documents` (`config/db.js`).
- [x] **Document Upload & Library:** Multi-file sequential upload, `language`/`tags`/`description` persistence, `POST /api/documents/:id/replace-file`, Delete (`Trash2`) buttons & modal wiring (`UploadDocumentScreen.jsx`, `DocumentLibraryScreen.jsx`, `documentRoutes.js`, `documentStore.js`).
- [x] **AI Config & Settings:** Fixed `maxOutputTokens` & `systemPrompt` mapping, added `POST /api/config/test-connection`, wired `admin_settings` (`topKChunks`, `safetyInstructions`) into `/api/chat`, removed swallowed errors & fake local fallback (`adminStore.js`, `AIManagementScreen.jsx`, `SettingsScreen.jsx`).
- [x] **AI Playground & Bulk Reindex:** Added `POST /api/config/playground` and `POST /api/documents/reindex-all`; replaced client simulations (`AIManagementScreen.jsx`, `configRoutes.js`, `documentRoutes.js`).
- [x] **User Management & Auth:** Added `POST /api/users/:id/reset-password`, `POST /api/auth/change-password`, `POST /api/real-auth/change-password`; removed fake `localStorage` user fallback & hardcoded `'12345678'` password checks; unified `AuthContext` Google login to `realGoogleAuthService`.
- [x] **User Portal Persistence:** Saved/restored full `messages[]` in `patient_conversations`, added conversation Delete button, surfaced sync errors (`UserDashboard.jsx`, `FloatingHealthChatbot.jsx`, `MinimalLibraryView.jsx`, `userPortalStorage.js`).
- [x] **Chat Attachment Analysis:** Added `POST /api/chat/attachment` and enabled frontend upload (`chatRoutes.js`, `FloatingHealthChatbot.jsx`).
- [x] **Auto-Embedding Hook & Admin Cleanup:** Added post-commit `embedChunksForDocument()` hook (`documentStore.js`) and removed duplicate Category CRUD from `SettingsScreen.jsx`.
- [x] **Admin Categories & 6-Language Localization:** Dedicated `CategoriesScreen.jsx` + `localizeCategories()` in `ExploreCategories.jsx` & `MinimalSidebar.jsx`.

## Pending (External Credentials / Environment / Pre-existing Test)
- [ ] **Kimi API Entitlement:** Resolve `403 Your current subscription does not have access to Kimi Code right now` (renew Kimi Code subscription or switch `KIMI_BASE_URL` / `KIMI_MODEL` to standard Moonshot/OpenAI credentials).
- [ ] **External Provider Credentials:** Configure `REAL_AUTH_JWT_SECRET` (32+ chars), `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`, `EMBEDDING_API_KEY`, `OCR_API_URL` / `OCR_API_KEY`, and `STORAGE_*` (S3/R2).
- [ ] **Investigate `test_scalable_rag_mariadb.js` Failure:** `postApprove.matchedCount >= 1` fails locally (MariaDB 10.4 InnoDB `FULLTEXT` sync behavior).
- [ ] **Production Deployment (Railway + Netlify):** Deploy when explicitly authorized by the user and run production DB migrations.
