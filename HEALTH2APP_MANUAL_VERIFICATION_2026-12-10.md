# Health2App™ — Complete Manual Verification & Acceptance Testing Guide
**Date:** 10 December 2026  
**Project:** `C:\Users\91969\Downloads\new global ai`  
**Local URLs:** Frontend `http://localhost:5173` · Backend `http://localhost:5000`

---

## 1. Today's Verified File Inventory (Read-Only `git status`)

### Modified Files (15)
- `backend/routes/documentRoutes.js` — Added `PATCH /:id/language-approval` (EN/HI/MR/GU/BN/AR), `GET /:id/versions`, `POST /:id/rollback` (transactional), and category validation on `POST /upload`.
- `backend/services/documentStore.js` — Added direct category matching/boosting in `rankChunksForQuery`.
- `frontend/public/assets/dr_pratap_founder_square.jpg` — Replaced with clean portrait (removed background poster and coat badge text).
- `frontend/src/App.jsx` — Added Hindi hero tagline `"बनो अपनी सेहत के ज्ञानी — अपनी ज़ुबानी"`.
- `frontend/src/admin/components/AdminLayout.jsx` — Updated branding to `Health2App™` and added sidebar routes for **Emergency Rules**, **Language Approvals**, and **Content Versions**.
- `frontend/src/admin/screens/DocumentLibraryScreen.jsx` — Fixed modal size (`max-w-5xl h-[86vh] max-h-[86vh]`) and tab bar (`shrink-0`, `flex-1 min-h-0`) across all 4 tabs.
- `frontend/src/admin/screens/UploadDocumentScreen.jsx` — Loaded categories from `GET /api/categories` (`cat.title`), removed silent default category, changed badge to **Pending Clinical Review**, updated Language dropdown to 6 Health2App™ languages, and changed button to **Upload & Process Document**.
- `frontend/src/components/DoctorProfileSection.jsx` — Updated image frame (`w-full h-auto block`, `border-2 border-white/90 ring-4 ring-emerald-200/25`).
- `frontend/src/components/ExploreCategories.jsx` — Limited homepage category pills to 5 (`slice(0, 5)`), keeping all categories in **View All Categories**.
- `frontend/src/components/LoginPage.jsx` — Updated branding to `Health2App™` and removed `1,000` / `HIPAA` claims.
- `frontend/src/components/RiskLevelsSection.jsx` & `frontend/src/i18n/translations.js` — Updated `"Suggested Next Step"` → `"Recommended Next Steps"`.
- `frontend/src/components/dashboard/FloatingHealthChatbot.jsx` — Set header to `Dr. Pratap AI Guidance`, wired `evaluateDraftEmergencyRules`, added `onFocus` mobile full-screen (`<768px`), sent `activeCategory?.title` to `/api/chat`, and integrated `trackEvent`.
- `frontend/src/utils/redflag.js` & `frontend/src/utils/redflag.test.js` — Added 25-category `DRAFT_EMERGENCY_CATEGORIES` + `evaluateDraftEmergencyRules()` (all `pending_clinical_review`).

### New Files (8)
- `backend/scripts/migrate_content_governance.js` (Applied locally to `global_db` after `global_db_backup.sql`)
- `backend/scripts/test_content_governance.js`
- `frontend/src/admin/screens/EmergencyRuleManagerScreen.jsx`
- `frontend/src/admin/screens/LanguageApprovalManagerScreen.jsx`
- `frontend/src/admin/screens/ContentVersionHistoryScreen.jsx`
- `frontend/src/utils/analytics.js`, `frontend/src/utils/analytics.test.js`, `frontend/src/utils/whatsappShare.test.js`

---

## 2. Screen-to-API Mapping

| Feature | Frontend Screen | Navigation Path | Backend / API Dependency | Expected Result |
|---|---|---|---|---|
| **Login & Branding** | `LoginPage.jsx` | `http://localhost:5173/login` | `POST /api/auth/login` | Shows `Health2App™`, no `1,000`/`HIPAA` text; admin login succeeds. |
| **Homepage & 5 Categories** | `App.jsx`, `ExploreCategories.jsx` | `http://localhost:5173/` | `GET /api/categories` | Hindi tagline visible, 5 category pills + **View All Categories**, clean square founder portrait. |
| **25-Category Emergency & Self-Harm** | `FloatingHealthChatbot.jsx` | `/` → Chat box | None (offline `redflag.js`) | Red card appears immediately before network call; self-harm never calls `/api/chat`. |
| **Category-Aware Upload** | `UploadDocumentScreen.jsx` | `/admin/dashboard#admin/upload` | `GET /api/categories`, `POST /api/documents/upload` | Real categories load, 6 languages shown, **Pending Clinical Review** badge, **Upload & Process Document** button. |
| **Document Library Modal** | `DocumentLibraryScreen.jsx` | `/admin/dashboard#admin/library` | `GET /api/documents`, `GET /api/documents/:id/chunks` | Fixed popup size and crisp 4-tab bar across all tabs. |
| **Emergency Rule Manager** | `EmergencyRuleManagerScreen.jsx` | Sidebar → **Emergency Rules** | `GET /api/settings`, `PUT /api/settings` | Lists 25 rules, supports Edit Draft / Approve / Reject / Publish / Deactivate. |
| **Language Approval Manager** | `LanguageApprovalManagerScreen.jsx` | Sidebar → **Language Approvals** | `GET /api/documents`, `PATCH /api/documents/:id/language-approval` | Lists 17 docs with EN/HI/MR/GU/BN/AR Approve & Reject controls. |
| **Content Version History** | `ContentVersionHistoryScreen.jsx` | Sidebar → **Content Versions** | `GET /api/documents/:id/versions`, `POST /api/documents/:id/rollback` | Lists versions and performs confirmed rollback. |

---

## 3. Manual Test Checklist

### A. Homepage, Branding & Founder Portrait
- **TEST-A1 — Hero & 5 Categories**
  - **Path:** `http://localhost:5173/`
  - **Steps:** Load homepage on Desktop (`1366×900`).
  - **Expected:** Hindi tagline `"बनो अपनी सेहत के ज्ञानी — अपनी ज़ुबानी"` appears above Symptom Chat; max 5 category pills shown; clicking **View All Categories** shows all categories including **My Research** and **NRI Health**.
  - **Status:** `[ ] NOT TESTED` · **Screenshot:** `test-a1-homepage.png`
- **TEST-A2 — Founder Portrait & Login Branding**
  - **Path:** Scroll to Founder section, then open `/login`.
  - **Expected:** Founder photo has clean wall & plain coat pocket, no stretching, crisp white/emerald border; `/login` shows `Health2App™` (no `Health Orbit Pro™`, `1,000`, or `HIPAA`).
  - **Status:** `[ ] NOT TESTED` · **Screenshot:** `test-a2-founder-login.png`

### B. Chatbot, Emergency Detection & WhatsApp
- **TEST-B1 — Header & Recommended Next Steps**
  - **Path:** `/` → Inline Chatbot & Risk Levels section
  - **Expected:** Chatbot header reads **`Dr. Pratap AI Guidance`**; Risk Levels badge reads **`Recommended Next Steps`**.
  - **Status:** `[ ] NOT TESTED`
- **TEST-B2 — Offline Emergency & Self-Harm Check**
  - **Path:** `/` → Chatbot input (or turn off backend / DevTools Offline)
  - **Sample Inputs:** `"chest pain going to left arm and sweating"`, `"सीने में दर्द और पसीना"`, `"ألم في الصدر"`, `"severe allergic reaction with throat swelling"`, `"want to die"`.
  - **Expected:** Red emergency card appears immediately; `"want to die"` shows crisis support and **no** `POST /api/chat` network call appears in DevTools Network tab.
  - **Status:** `[ ] NOT TESTED` · **Screenshot:** `test-b2-emergency.png`
- **TEST-B3 — WhatsApp Preview, Edit & Cancel**
  - **Path:** `/` → Chatbot → **Share on WhatsApp** button
  - **Steps:** Click **Share on WhatsApp** → verify modal opens → edit text → click **Cancel** (no WhatsApp tab opens).
  - **Status:** `[ ] NOT TESTED`

### C. Admin Console Workflows (Requires Admin Login)
- **TEST-C1 — Upload Document Screen**
  - **Path:** `/login` (Admin) → Sidebar → **Upload Document**
  - **Expected:** **Pending Clinical Review** badge; Primary Medical Category dropdown lists real categories; Language dropdown lists EN/HI/MR/GU/BN/AR; submit button reads **Upload & Process Document**; submitting without selecting a category shows alert.
  - **Status:** `[ ] NOT TESTED` · **Screenshot:** `test-c1-upload.png`
- **TEST-C2 — Document Library Modal Consistency**
  - **Path:** Sidebar → **Document Library** → Click eye icon on any document → Switch across all 4 tabs (`Original Document`, `Overview & Summary`, `Extracted Text & Chunks`, `Metadata & Vectors`).
  - **Expected:** Modal dimensions remain identical across all 4 tabs; tab bar never clips or shrinks.
  - **Status:** `[ ] NOT TESTED` · **Screenshot:** `test-c2-modal.png`
- **TEST-C3 — Emergency Rule Manager**
  - **Path:** Sidebar → **Emergency Rules**
  - **Steps:** Search `"anaphylaxis"` → click **Edit Draft** → add keyword → **Save Draft** → reload page (`Ctrl+R`).
  - **Expected:** Saved keyword persists after reload; rule remains `pending_clinical_review`. **Publish / Activate** only appears after **Approve**.
  - **Status:** `[ ] NOT TESTED`
- **TEST-C4 — Language Approval Manager (EN/HI/MR/GU/BN/AR)**
  - **Path:** Sidebar → **Language Approvals**
  - **Expected:** All 17 documents load (no HTTP 401); all 6 language badges (`EN`, `HI`, `MR`, `GU`, `BN`, `AR`) appear independently; Reject without reason is blocked. *(Note: Approving `GU`/`BN`/`AR` requires `gu_approved`/`bn_approved`/`ar_approved` columns from `migrate_content_governance.js --apply` if not yet re-applied.)*
  - **Status:** `[ ] NOT TESTED`
- **TEST-C5 — Content Version History & Rollback**
  - **Path:** Sidebar → **Content Versions**
  - **Steps:** Click **View Versions** on a document.
  - **Expected:** Loads real versions from `GET /api/documents/:id/versions` without error.
  - **Status:** `[ ] NOT TESTED`

### D. Responsive & Arabic RTL Checks (DevTools Device Toolbar)
- **TEST-D1 — Mobile `390×844`:** Chat input visible near top, tapping input expands chat full-screen, floating DPDP panel hidden (`hidden md:block`), zero horizontal overflow. **Status:** `[ ] NOT TESTED`
- **TEST-D2 — Tablet `768×1024`:** Balanced grids, no overlapping floating controls. **Status:** `[ ] NOT TESTED`
- **TEST-D3 — Arabic RTL (`390×844`):** Switch language selector to `AR` → verify `dir="rtl"` alignment, right-aligned text, and readable controls. **Status:** `[ ] NOT TESTED`

---

## 4. Data Safety & Cleanup Rules
- **Do NOT delete or edit** any of the existing 17 `documents` records.
- If you upload a test document during **TEST-C1** or **TEST-C4**, prefix its title with `[TEST]` so you can delete only that test document afterward via **Document Library → Delete**.

---

## 5. Manual Verification Tracking Table

| Module | Test Cases | PASS | FAIL | BLOCKED | NOT TESTED |
|---|---:|---:|---:|---:|---:|
| A. Homepage, Branding & Founder Portrait | 2 | 0 | 0 | 0 | 2 |
| B. Chatbot, Emergency & WhatsApp | 3 | 0 | 0 | 0 | 3 |
| C. Admin Console Workflows | 5 | 0 | 0 | 0 | 5 |
| D. Responsive & Arabic RTL | 3 | 0 | 0 | 0 | 3 |
| **Total** | **13** | **0** | **0** | **0** | **13** |
