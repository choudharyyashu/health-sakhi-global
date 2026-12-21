# Business & Clinical Safety Rules — Health Orbit Pro™

## 1. Clinical RAG Grounding & Safety Rules
- **Approval Gate:** Public chat (`POST /api/chat`), attachment chat (`POST /api/chat/attachment`), and AI Playground (`POST /api/config/playground`) retrieve **only** from documents with `approval_status = 'approved'`, `ingestion_status = 'extracted'`, and `is_incomplete = 0` (`documentStore.js`).
- **No Unverified Answers:** If no approved chunks match and no emergency red-flag trigger is detected, `/api/chat` returns a deterministic insufficient-information message without calling the LLM.
- **No Diagnosis / No Prescriptions:** System prompts (`STRICT_DOCUMENT_SYSTEM_PROMPT` + `admin_settings.safetyInstructions`) enforce educational guidance only, no definitive diagnoses, and no drug prescriptions.
- **Emergency Escalation:** Critical symptom keywords (`detectEmergency` in `chatRoutes.js`) override urgency to `RED` and direct immediate emergency care (`108` / `112` / `911`).
- **Citation Verification:** Any `CARD-XXX` cited in the LLM reply that is absent from `retrieval.sourceDetails` is flagged in `metadata.unverified_citations`.
- **Conflict Disclosure:** When multiple approved sources match with differing guidance (`retrieval.hasConflict`), the LLM is instructed to disclose differences and cite each source.
- **Model Temperature Constraint:** Kimi `k2.8` models require `temperature = 1` (`openaiService.js:127`).

## 2. UI, Language & Persona Rules
- **6 Supported Languages:** `EN`, `HI`, `MR`, `GU`, `BN`, `AR` (with automatic `dir="rtl"` for `AR`).
- **Dynamic Category Localization:** Built-in categories fetched from `/api/categories` are localized via `localizeCategories()` (`ExploreCategories.jsx`), preserving any custom or Admin-renamed categories.
- **Terminology & Branding:** Patient-facing UI uses `"Human Digital Medical Guidance"` and Dr. Pratap Madhukar's consultation persona; visible `"triage"`/`"triaging"` and `"AI Avatar"` strings are disallowed.
- **Theme:** SeaGreen (`#2E8B57`, hover `#247147`) primary accent across Landing, User Portal, and Admin Console.

## 3. Security & Authorization Rules
- **Admin Endpoints:** Protected by `requireAdminAccess` (`realAuthMiddleware.js`). Production fails closed (`503`) unless `REAL_AUTH_JWT_SECRET` (>= 32 chars) or `ADMIN_API_KEY` is configured; local loopback bypass is strictly non-production only.
- **Public Registration:** `/api/auth/register` and `/api/real-auth/register` always assign the standard user role (`User` / `user`), ignoring any client-supplied admin role.
- **Google OAuth:** `/api/real-auth/google` blocks `admin` accounts and refuses silent linking with existing local password accounts (`ACCOUNT_LINKING_REQUIRED`).
- **Rate Limits:** `/api/chat` (30 req/min/IP), `/api/auth/*` (30 req/min/IP), `/api/feedback` (15 req/5 min/IP), `/api/real-auth/login` (DB-backed lockout: 5 failures per IP+email, 20 per IP / 15 min).
