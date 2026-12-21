# Changelog — Health Orbit Pro™

## 2026-12-02 — Full UI-to-Backend Integration & Localization Updates

### Added
- **Admin Categories Screen:** [CategoriesScreen.jsx](file:///c:/Users/91969/Downloads/new%20global%20ai/frontend/src/admin/screens/CategoriesScreen.jsx) wired to `/api/categories` and added to [AdminLayout.jsx](file:///c:/Users/91969/Downloads/new%20global%20ai/frontend/src/admin/components/AdminLayout.jsx).
- **Backend Endpoints:**
  - `POST /api/documents/:id/replace-file` (`documentRoutes.js` / `documentStore.replaceDocumentFile`)
  - `POST /api/documents/reindex-all` (`documentRoutes.js` / `documentStore.reprocessAllDocuments`)
  - `POST /api/config/test-connection` (`configRoutes.js`)
  - `POST /api/config/playground` (`configRoutes.js`)
  - `POST /api/auth/change-password` & `POST /api/users/:id/reset-password` (`authUsersRoutes.js`)
  - `POST /api/real-auth/change-password` (`realAuthRoutes.js`)
  - `POST /api/chat/attachment` (`chatRoutes.js`)
- **Database & Hooks:** Applied `migrate_real_auth.js --apply`; added `documents.tags`, `documents.description`, and post-commit `embedChunksForDocument()` hook.

### Changed
- **Frontend-Backend Integration:** Replaced simulated/mock handlers in `adminStore.js`, `AIManagementScreen.jsx`, `UserManagementScreen.jsx`, `SettingsScreen.jsx`, `ProfileSettingsModal.jsx`, `UserDashboard.jsx`, `FloatingHealthChatbot.jsx`, `userPortalStorage.js`, and `AuthContext.jsx` with real backend API calls and explicit error surfacing.
- **Localization & Terminology:** Added `localizeCategories()` in `ExploreCategories.jsx` (shared with `MinimalSidebar.jsx`), localized `DemoVideoSection.jsx` & `FeedbackCard.jsx` labels, removed remaining regional `triage` terms in `translations.js` + `portalCategories.js` + `clinicalCardsCatalog.js`, and updated `WorkflowStepPage.jsx` & `chat.botName` to `Human Digital Medical Guidance`.

### Removed
- Removed duplicate Category Cards CRUD block from `SettingsScreen.jsx`.
- Removed simulated `setTimeout` playground/reindex mocks and fake `"Operational (Local Mode)"` connection fallback.
