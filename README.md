# Health Orbit Pro™ (GlobalHealthAI)

Multilingual, physician-supervised clinical guidance and RAG knowledge platform built with **React 19 + Vite 6** (`frontend/`) and **Node.js + Express + MariaDB (`mysql2`)** (`backend/`).

## Key Capabilities
- **6-Language Patient Portal & Landing Page:** English (`EN`), Hindi (`HI`), Marathi (`MR`), Gujarati (`GU`), Bengali (`BN`), and Arabic (`AR` with RTL support).
- **Grounded Clinical RAG Chat (`/api/chat`, `/api/chat/attachment`):** Retrieves approved clinical cards and document chunks from MariaDB (`FULLTEXT` + optional vector hybrid scoring) and generates physician-voiced responses with source citations.
- **Dynamic Clinical Categories:** Admin-managed categories (`clinical_categories`) synced live to the landing page and user portal sidebar.
- **Admin Console (`#admin/*`):** Document upload (PDF/DOCX/TXT/MD), approval/rejection/archiving, chunk inspection, single & bulk reindexing, AI config & playground, user management, categories CRUD, feedback inbox, and platform settings.
- **Dual Auth Architecture:** Legacy app-user auth (`/api/auth/*`) and hardened JWT + Google GIS auth (`/api/real-auth/*`).

## Prerequisites
- **Node.js** (v18+ / v24 tested)
- **MariaDB / MySQL** (tested on `10.4.32-MariaDB`, database `global_db`)

## Local Setup

### 1. Backend (`backend/`)
```powershell
cd backend
npm install
# Configure backend/.env (see backend/.env.example if present; set DB_*, KIMI_API_KEY, etc.)
node scripts/migrate_rag_knowledge_base.js --apply
node scripts/migrate_real_auth.js --apply
npm run dev   # or: npm start
```
Backend runs on `http://localhost:5000` by default. Health check: `GET /api/health`.

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm install
# Configure frontend/.env (VITE_API_URL=http://localhost:5000, optional VITE_GOOGLE_CLIENT_ID)
npm run dev
```
Frontend runs on `http://localhost:5173`. Production build: `npm run build`.

## Documentation
- [AGENTS.md](./AGENTS.md) — Agent workspace rules and verification commands
- [docs/PRD.md](./docs/PRD.md) — Product requirements & user roles
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System & RAG pipeline architecture
- [docs/DATABASE.md](./docs/DATABASE.md) — MariaDB schema & migrations
- [docs/API.md](./docs/API.md) — Complete REST API reference
- [docs/BUSINESS_RULES.md](./docs/BUSINESS_RULES.md) — Clinical, security & domain rules
- [docs/TASKS.md](./docs/TASKS.md) — Completed & pending task tracker
- [docs/CHANGELOG.md](./docs/CHANGELOG.md) — Verified implementation changelog
- [docs/KNOWN_ISSUES.md](./docs/KNOWN_ISSUES.md) — Known issues & external blockers
- [docs/HANDOVER.md](./docs/HANDOVER.md) — Operations & deployment handover
