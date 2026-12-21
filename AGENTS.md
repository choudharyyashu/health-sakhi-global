# AGENTS.md — Health Orbit Pro™ Workspace Guide

Project-wide instructions for AI coding agents working in `new global ai`.

## 1. Repository Layout
- `frontend/` — React 19 + Vite 6 + Tailwind CSS v3 SPA (`src/App.jsx`, `src/components/`, `src/admin/`, `src/context/`, `src/services/`, `src/i18n/translations.js`).
- `backend/` — Node.js (ESM) + Express 4 + `mysql2/promise` REST API (`server.js`, `routes/`, `services/`, `middleware/`, `config/`, `utils/`, `scripts/`).
- `docs/` — Architecture, PRD, database, API, business rules, tasks, changelog, known issues, and handover documentation.
- `.agents/rules/` & `.agents/skills/` — Antigravity workspace rules and reusable workflow skills.

## 2. Architecture & Data Rules
- **Database:** MariaDB / MySQL (`global_db`) accessed directly via `mysql2/promise` connection pool (`backend/config/db.js`). **Do NOT introduce Prisma or any ORM.**
- **Migrations:** Startup auto-ensures base tables; use idempotent scripts in `backend/scripts/migrate_*.js` (`--apply`) for schema changes. Never drop or truncate existing tables.
- **RAG Grounding:** Chat retrieval (`retrieveGroundedContext` in `backend/services/documentStore.js`) MUST ONLY return chunks from documents where `approval_status = 'approved'` AND `ingestion_status = 'extracted'` AND `c.is_incomplete = 0`.
- **No Fake Fallbacks:** Never swallow backend HTTP errors or return simulated `200 OK` responses when an API call or external provider fails.
- **UI & Theme:** SeaGreen (`#2E8B57`, hover `#247147`) primary theme with white/dark surfaces (`#0B132B` / `#0F1C36`). Preserve all 6 supported languages (`EN`, `HI`, `MR`, `GU`, `BN`, `AR`) and Arabic RTL (`dir="rtl"`).
- **Clinical Persona:** Patient-facing chatbot guidance uses the physician consultation persona (Dr. Pratap Madhukar) and must avoid `"triage"`/`"triaging"` or `"AI Avatar"` wording in visible UI.

## 3. Environment & Security
- Never read, print, commit, or expose secrets from `backend/.env` or `frontend/.env`.
- Admin endpoints must remain protected by `requireAdminAccess` (`backend/middleware/realAuthMiddleware.js`).
- Public registration (`/api/auth/register`, `/api/real-auth/register`) must always assign the default user role (`User` / `user`), never client-supplied `admin`.

## 4. Verification Commands
- **Backend syntax:** `cd backend; node --check server.js` (and modified `routes/*.js`, `services/*.js`).
- **Backend tests:** `cd backend; node scripts/test_clinical_card_parser.js`, `test_real_auth_security.js`, `test_p0_rag_security.js`, `test_platform_integration.js`, `test_rag_pipeline.js`, `test_master_rag_complete.js`, `test_scalable_rag_mariadb.js`.
- **Frontend build:** `cd frontend; npm run build`.
- **PowerShell:** Use `;` (not `&&`) when chaining commands on Windows.
