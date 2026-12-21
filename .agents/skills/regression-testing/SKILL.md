---
name: regression-testing
description: >-
  Backend and frontend regression verification workflow for Health Orbit Pro™.
  Use after code changes to run syntax checks, Vite production build, and all
  backend test scripts with honest pass/fail reporting.
---

# Regression Testing Skill

1. **Backend Syntax:** Run `cd backend; Get-ChildItem "server.js","routes/*.js","services/*.js","config/*.js","middleware/*.js" | ForEach-Object { node --check $_.FullName }`.
2. **Backend Test Suite:** Run in `backend/`:
   - `node scripts/test_clinical_card_parser.js`
   - `node scripts/test_real_auth_security.js`
   - `node scripts/test_p0_rag_security.js`
   - `node scripts/test_platform_integration.js`
   - `node scripts/test_rag_pipeline.js`
   - `node scripts/test_master_rag_complete.js`
   - `node scripts/test_scalable_rag_mariadb.js` (note: check `postApprove.matchedCount >= 1` honestly; never weaken assertions).
3. **Frontend Build:** Run `cd frontend; npm run build`.
4. **Report:** State exact pass/fail counts and distinguish locally verified endpoints from external-credential-dependent behavior.
