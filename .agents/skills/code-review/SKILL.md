---
name: code-review
description: >-
  Senior code review checklist for Health Orbit Pro™. Use before finalizing any
  pull request or multi-file change to check security, RAG safety, error
  handling, and strict scope control.
---

# Code Review Skill

1. **Diff Scope:** Confirm only task-related files were changed and no `.env`, credentials, or unrelated working modules were altered.
2. **No Fake Fallbacks:** Verify frontend store/screen handlers check `res.ok`, await async operations, and surface real backend errors instead of faking success.
3. **Security & Auth:** Confirm admin/user role checks happen server-side, public registration hardcodes `User`/`user`, and no secrets or hashes are returned in JSON.
4. **RAG Integrity:** Confirm retrieval still filters `approval_status = 'approved'`, `ingestion_status = 'extracted'`, and `is_incomplete = 0`.
5. **Checks:** Confirm `node --check`, `npm run build`, and relevant `test_*.js` scripts ran after the final edit.
