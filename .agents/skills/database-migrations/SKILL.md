---
name: database-migrations
description: >-
  Safe MariaDB/MySQL migration workflow using mysql2 scripts for Health Orbit
  Pro™. Use when inspecting schema state, adding columns/tables, or running
  backend/scripts/migrate_*.js safely.
---

# Database Migrations Skill

1. **No Prisma:** All schema operations use `mysql2/promise` and idempotent Node scripts in `backend/scripts/`.
2. **Dry-Run First:** Always inspect and run migration scripts without `--apply` first to verify target database (`global_db`), engine (`InnoDB`), and existing row preservation.
3. **Idempotent SQL:** Check `INFORMATION_SCHEMA.TABLES` / `INFORMATION_SCHEMA.COLUMNS` / `INFORMATION_SCHEMA.STATISTICS` before running `ALTER TABLE` or `CREATE INDEX`. Never drop or truncate existing tables.
4. **FK-Safe Deletes:** `document_pages`, `document_chunks`, `clinical_cards`, and `document_approval_history` use `ON DELETE RESTRICT`; delete children in order inside a transaction.
5. **Verify:** Re-run dry-run after `--apply` and run `SHOW TABLES` / `SHOW COLUMNS` to confirm schema state.
