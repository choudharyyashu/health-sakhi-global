# System Architecture — Health Orbit Pro™

## 1. High-Level Topology
```text
Browser (React 19 + Vite 6 SPA, :5173 / Netlify)
  │  HTTP/JSON + Multipart FormData (apiUrl() via VITE_API_URL)
  ▼
Express 4 API Server (Node.js ESM, backend/server.js, :5000 / Railway)
  ├── Auth & RBAC Middleware (realAuthMiddleware.js, realRateLimitMiddleware.js)
  ├── Route Modules (routes/*.js)
  ├── Services (openaiService, documentStore, pdfService, storageService, embeddingService, clinicalCardParser, aiConfigService, aiLoggerService, costService, conversationState)
  │
  ├──► MariaDB / MySQL (global_db via mysql2/promise pool in config/db.js)
  ├──► Kimi / Moonshot / OpenAI API (openai SDK in openaiService.js)
  └──► Optional External Providers: S3/R2 Storage, OCR API, Embeddings API, Google TokenInfo
```

## 2. Frontend Architecture (`frontend/src/`)
- **Routing (`App.jsx`):** Client-side `history.pushState` + `popstate`/`hashchange` supporting `/`, `/login`, `/real-login`, `/user/dashboard` (`#user`), `/category/:id`, `/workflow/:stepId`, and `#admin/*` (`AdminLayout.jsx`).
- **Contexts:**
  - `LanguageContext.jsx`: 6 languages (`EN`, `HI`, `MR`, `GU`, `BN`, `AR`), persists to `localStorage`, updates `document.documentElement.dir`.
  - `AuthContext.jsx`: Legacy/app-user session (`POST /api/auth/login`, `/register`), Google GIS via `realGoogleAuth.js` -> `POST /api/real-auth/google`.
  - `RealAuthContext.jsx`: JWT-backed `real_users` session on `/real-login`.
  - `ThemeContext.jsx`: Light/dark theme state (`ThemeToggle.jsx` currently returns `null`).
- **Admin State (`admin/store/adminStore.js`):** Module-level store hydrating from `/api/documents`, `/api/config/telemetry`, `/api/users`, `/api/config`, `/api/settings`, `/api/activities`, `/api/feedback`.

## 3. Document & RAG Pipeline
1. **Upload / Replace:** `multer` saves to `backend/uploads/` (`.pdf`, `.docx`, `.txt`, `.md`, max 50 MB).
2. **Extraction (`pdfService.js` + `mammoth`):** Extracts page-delimited text (`[Page N]`). If PDF appears scanned and `OCR_API_URL` is unset, fails with HTTP `422` (`parsing_failed`).
3. **Original File Storage (`storageService.js`):** Uploads to S3/R2 via AWS SigV4 if `STORAGE_*` env vars are set; otherwise retains `local-ephemeral` path.
4. **Parsing & Chunking (`clinicalCardParser.js`, `documentStore.js`):** Detects `CARD-XXX` clinical cards vs `unstructured_fallback` / `batch_preamble` chunks and persists `documents`, `document_pages`, `document_chunks`, `clinical_cards`.
5. **Embeddings (`embeddingService.js`):** Optional post-commit `embedChunksForDocument()` populates `embedding_json` when `EMBEDDING_API_KEY` is set; otherwise skipped cleanly.
6. **Approval Gate (`PATCH /api/documents/:id/approval`):** Transitions `pending_review` -> `approved` | `rejected` | `archived` and logs `document_approval_history`.
7. **Retrieval & Generation (`retrieveGroundedContext()` + `callOpenAI()`):** Queries ONLY `approval_status = 'approved'`, `ingestion_status = 'extracted'`, `is_incomplete = 0` chunks via `card_id` match + MariaDB `FULLTEXT` (+ cosine similarity if embeddings exist), applies `admin_settings` (`topKChunks`, `safetyInstructions`), calls LLM, verifies `CARD-XXX` citations, and logs to `ai_logs` / `chat_leads`.
