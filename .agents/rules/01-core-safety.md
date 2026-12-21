---
trigger: always_on
---

# Core Workspace Safety & Engineering Rules

1. **No Secret Exposure:** Never read, print, log, or commit credentials or API keys from `backend/.env` or `frontend/.env`.
2. **No Prisma / No ORM:** Use the existing `mysql2/promise` pool in `backend/config/db.js`. Never add Prisma or another ORM.
3. **No Fake Success Fallbacks:** Never swallow backend errors or return simulated `200 OK` responses when an API call or external provider fails.
4. **Preserve Working Features:** Never modify the Kimi RAG chat contract, 6-language support, or existing database records without explicit scope.
5. **Shell & Deployment:** On Windows PowerShell, chain commands with `;` (not `&&`). Never commit, push, or deploy to Railway/Netlify unless explicitly instructed.
