---
name: final-integration
description: >-
  Final pre-handover and pre-deployment verification workflow for Health Orbit
  Pro™. Use when verifying end-to-end UI-to-API wiring, documentation accuracy,
  and Railway/Netlify readiness before release.
---

# Final Integration Skill

1. **Contract & UI Audit:** Verify frontend payloads match backend route expectations (`adminStore.js`, `userPortalStorage.js`, `CategoriesScreen.jsx`, `FloatingHealthChatbot.jsx`).
2. **Health & DB Check:** Verify `GET /api/health` (`dbConnected: true`), applied migrations (`migrate_rag_knowledge_base.js`, `migrate_real_auth.js`), and zero orphaned/unused routes.
3. **External Provider Readiness:** Check `GET /api/config/telemetry` flags (`embeddingConfigured`, `ocrConfigured`, `persistentStorageConfigured`) and Kimi/Google/JWT env requirements without exposing secrets.
4. **Docs Sync:** Ensure `docs/CHANGELOG.md`, `docs/TASKS.md`, `docs/KNOWN_ISSUES.md`, and `docs/HANDOVER.md` reflect the verified state.
5. **Gate:** Run `regression-testing` before declaring integration ready; never push or deploy without explicit authorization.
