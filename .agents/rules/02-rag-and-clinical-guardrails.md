---
trigger: model_decision
description: Apply when modifying RAG retrieval, document ingestion, clinical chat routes, or Kimi/LLM integration in backend/.
---

# RAG & Clinical Safety Guardrails

1. **Approval Gate:** `retrieveGroundedContext()` in `backend/services/documentStore.js` must strictly filter `d.approval_status = 'approved'`, `d.ingestion_status = 'extracted'`, and `c.is_incomplete = 0`.
2. **Insufficient-Information Short-Circuit:** When no approved chunks match and no emergency trigger is present, `/api/chat` must return the deterministic insufficient-information reply without invoking the LLM.
3. **Model Temperature:** Keep the `temperature = 1` override for `k2.8` models in `backend/services/openaiService.js`.
4. **Citation & Conflict Checks:** Preserve `CARD-XXX` unverified-citation flagging and conflict disclosure rules in `backend/routes/chatRoutes.js`.
5. **Transactional Child Cleanup:** `deleteDocumentById()` must delete `document_approval_history`, `clinical_cards`, `document_chunks`, and `document_pages` before `documents`.
