---
name: bug-fix
description: >-
  Targeted bug diagnosis and minimal-diff fix workflow for Health Orbit Pro™.
  Use when fixing a reported UI error, broken API call, state mismatch, or
  failing test without introducing unrelated refactors.
---

# Bug Fix Skill

1. **Reproduce & Locate:** Search `frontend/src/` or `backend/` for the exact component, handler, or route throwing the error.
2. **Check Root Cause:** Distinguish HMR/browser-cache issues (`ERR_CACHE_OPERATION_NOT_SUPPORTED`), external provider errors (e.g., Kimi `403`), and genuine code/contract bugs.
3. **Apply Minimal Fix:** Edit only the affected files; never add fake success fallbacks or swallow errors.
4. **Verify:**
   - Backend: `cd backend; node --check <modified_file>` and run relevant `scripts/test_*.js`.
   - Frontend: `cd frontend; npm run build`.
