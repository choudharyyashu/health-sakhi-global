# REST API Reference — Health Orbit Pro™

Base URL: `http://localhost:5000` (local) or `VITE_API_URL` (production).

## 1. System & Health
- `GET /api/health` (Public) — Pings MariaDB (`SELECT 1`) and returns `{ status, dbConnected, database, provider, model }`.

## 2. Authentication & Users
### Legacy / App Users (`/api/auth` & `/api/users`)
- `POST /api/auth/login` (Public, rate-limited) — `{ email, password, role? }` -> `{ success, user, token }`.
- `POST /api/auth/register` (Public, rate-limited) — `{ name, email, password }` -> Always assigns `User` role.
- `POST /api/auth/change-password` — `{ email, currentPassword, newPassword }` -> Verifies current hash and updates `app_users`.
- `GET /api/users` (`requireAdminAccess`) — Lists `app_users` (hashes excluded).
- `POST /api/users` (`requireAdminAccess`) — Creates `Admin` or `User`.
- `PATCH /api/users/:id` (`requireAdminAccess`) — Updates `name`, `email`, `role`, `status`, or `password`.
- `DELETE /api/users/:id` (`requireAdminAccess`) — Deletes user.
- `POST /api/users/:id/reset-password` (`requireAdminAccess`) — Sets supplied `newPassword` or generates a random `temporaryPassword`.

### Real Auth (`/api/real-auth`)
- `POST /api/real-auth/register` (Public) — Registers `real_users` with `user` role (`scrypt` hash).
- `POST /api/real-auth/login` (Public, DB rate-limited) — Returns HS256 JWT + user.
- `POST /api/real-auth/google` (Public) — Verifies Google ID token via `oauth2.googleapis.com/tokeninfo`; blocks `admin` accounts and silent email linking.
- `GET /api/real-auth/me` (`requireRealAuth`) — Returns current JWT user.
- `POST /api/real-auth/logout` (`requireRealAuth`) — Revokes JWT `jti` in `real_revoked_tokens`.
- `POST /api/real-auth/change-password` (`requireRealAuth`) — Verifies current password, updates hash, revokes current token.
- `GET /api/real-auth/admin/status` (`requireRealAdmin`) — Verifies admin JWT access.

## 3. Documents & RAG (`/api/documents`, all `requireAdminAccess`)
- `GET /api/documents` — Lists all documents with preview, metadata, `approval_status`, `ingestion_status`, `tags`, `description`.
- `POST /api/documents/upload` — Multipart `file` (`.pdf`, `.docx`, `.txt`, `.md`, 50 MB max) + `title`, `category`, `sourceType`, `language`, `tags`, `description`. The response's `questionCards` is `{ ready, incomplete }`: how many question cards the website can show, and the cards left out because the answer or emergency signs are missing. `/:id/approval` and `/:id/replace-file` return it too.
- `POST /api/documents/:id/replace-file` — Multipart `file`; replaces source file and rebuilds pages/chunks/cards.
- `PATCH /api/documents/:id` — Updates `title`, `category`, `sourceType`.
- `PATCH /api/documents/:id/approval` — `{ approval_status, reason? }` (`pending_review` | `approved` | `rejected` | `archived`).
- `POST /api/documents/:id/reprocess` & `POST /api/documents/:id/reindex` — Rebuilds chunks/cards (`allowApprovedOverwrite` flag).
- `POST /api/documents/reindex-all` — Bulk reprocesses all eligible documents sequentially (409 if already running).
- `DELETE /api/documents/:id` — Transactional delete of child tables + `documents`.
- `GET /api/documents/:id/chunks` — Returns chunks and parsed `clinical_cards`.
- `GET /api/documents/:id/file` — Streams original stored file.

## 4. Clinical Chat (`/api`)
- `POST /api/chat` (Public, 30 req/min IP limit) — `{ message, history, documentId, category, userId, language }` -> Grounded RAG + Kimi response, `sources`, `urgency`, `metadata`.
- `POST /api/chat/attachment` (Public, 30 req/min IP limit) — Multipart `file` (15 MB max) + `message`, `language`, `category`, `history` -> Extracts report text (or OCR if configured) and runs Kimi/RAG analysis.

## 5. AI Configuration & Telemetry (`/api/config`, all `requireAdminAccess`)
- `GET /api/config` & `POST /api/config` — Reads/updates `ai_config` (`model`, `temperature`, `max_tokens`, `enabled_modules`, `system_prompt_chat`).
- `POST /api/config/test-connection` — Performs live LLM connectivity ping without exposing API keys.
- `POST /api/config/playground` — `{ query, language }` -> Executes real RAG + LLM test query.
- `GET /api/config/telemetry` — Returns provider, model, `embeddingConfigured`, `ocrConfigured`, `persistentStorageConfigured`, `kbStats`, `recentLogs`.
- `GET /api/config/logs` — Last 50 rows from `ai_logs`.

## 6. Categories, Feedback, Settings, Activities & User Portal
- `GET /api/categories` (Public, `?all=1`) & `POST / PATCH :id / DELETE :id /api/categories` (`requireAdminAccess`).
  - `POST` / `PATCH` also accept `section` (`life-stage` = landing page tile, `library`) and `imageData` (JPG/PNG/WebP data URL, max 1 MB). `GET /api/categories/:id/image` (Public) serves the photo.
- `GET /api/health-cards?category=<id>` (Public): question cards from approved documents only; empty list when a category has none.
  - A card also has `hi` (same fields in Hindi) only when its entry in `backend/data/health_cards_hi.json` has `"approved": true` and `sourceHash` still matches the English text. Set `approved` only after the doctor approves that card; set it back to `false` if its Hindi is edited.
- `POST /api/feedback` (Public, rate-limited) & `GET / PATCH :id /api/feedback` (`requireAdminAccess`).
- `GET / PUT /api/settings` (`requireAdminAccess`).
- `GET / POST / DELETE /api/activities` (`requireAdminAccess`).
- `GET/PUT /api/portal/profile`, `GET/POST/DELETE /api/portal/conversations`, `GET/POST/DELETE /api/portal/reports` (`requirePortalUser`).
