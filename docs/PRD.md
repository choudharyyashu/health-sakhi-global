# Product Requirements Document (PRD) — Health Orbit Pro™

## 1. Product Vision
Health Orbit Pro™ (GlobalHealthAI) is a multilingual, physician-supervised clinical guidance and educational symptom-awareness platform. It pairs a 6-language patient experience with a curated, approval-gated clinical knowledge base and RAG chatbot.

## 2. User Roles
1. **Public Visitor (`guest`):**
   - Browses landing page, 6-language onboarding video (`DemoVideoSection`), clinical categories (`ExploreCategories`), risk levels, DPDP privacy controls, FAQs, and submits patient feedback (`FeedbackCard`).
   - Interacts with category-scoped clinical chat (`FloatingHealthChatbot` inline or `/category/:id` micro-apps).
2. **Registered Patient (`user`):**
   - Signs in via `/login` (`app_users`) or `/real-login` (`real_users`, including Google GIS when configured).
   - Accesses `/user/dashboard` (`UserDashboard.jsx`): persists full conversation history (`patient_conversations`), saved assessment reports (`patient_reports`), profile (`patient_profiles`), and changes password.
3. **Administrator (`admin`):**
   - Accesses `#admin/*` (`AdminLayout.jsx`): manages knowledge documents (upload, replace file, inspect chunks, approve/reject/archive, single & bulk reindex, delete), AI configuration & playground, user accounts & password resets, dynamic clinical categories, patient feedback triage, and platform settings.

## 3. Functional Scope & Status

| Feature Area | Status | Notes |
|---|---|---|
| Landing page & 6-language UI (`EN`, `HI`, `MR`, `GU`, `BN`, `AR` RTL) | **Verified** | `LanguageContext.jsx` + `translations.js`; categories & modals localized |
| Dynamic Categories CRUD & UI Sync | **Verified** | `CategoriesScreen.jsx` <-> `/api/categories` <-> `ExploreCategories.jsx` & `MinimalSidebar.jsx` |
| Clinical RAG Chat (`/api/chat`) | **Code Verified** | Grounded in approved MariaDB chunks; live Kimi calls currently blocked by external `403` Kimi Code subscription error |
| Chat Attachment Analysis (`/api/chat/attachment`) | **Code Verified** | PDF/DOCX/TXT text extraction implemented; scanned PDFs/images require `OCR_API_URL` |
| Patient Feedback (`FeedbackCard` + Admin Inbox) | **Verified** | `POST /api/feedback`, `GET/PATCH /api/feedback` |
| User Portal Persistence (`/user/dashboard`) | **Code Verified** | Full `messages[]` saved/restored/deleted via `/api/portal/*` |
| Document Lifecycle (Upload, Replace, Approve, Reindex, Delete) | **Code Verified** | Multi-file upload, `tags`/`description`, `replace-file`, `reindex-all`, delete modal wired |
| AI Config, Test Connection & Playground | **Code Verified** | Wired to `/api/config/*` & `/api/settings`; live Kimi test depends on active subscription |
| Real Auth (`/api/real-auth/*`) & Legacy Auth (`/api/auth/*`) | **Code Verified** | `real_users` migration applied; `REAL_AUTH_JWT_SECRET` & `GOOGLE_CLIENT_ID` unconfigured locally |
| Automated Embeddings, Cloud Storage (S3/R2), OCR | **External Pending** | Services implemented; `EMBEDDING_API_KEY`, `STORAGE_*`, `OCR_API_URL` not configured in `.env` |
