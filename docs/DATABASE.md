# Database Schema & Migrations — `global_db` (MariaDB / MySQL)

- **Engine:** MariaDB `10.4.32-MariaDB` (InnoDB, `utf8mb4`), accessed via `mysql2/promise` pool (`backend/config/db.js`). **No ORM/Prisma is used.**

## 1. Auto-Initialized Tables (Created on Boot)
- `ai_config` (`config/db.js`): `id`, `model`, `temperature`, `max_tokens`, `enabled_modules` (`JSON`), `system_prompt_chat`, `daily_cost_limit`, `updated_at`.
- `documents` (`config/db.js`): `id` (`VARCHAR(64)` PK), `title`, `category`, `source_type`, `file_name`, `file_path`, `file_size`, `extracted_text` (`LONGTEXT`), `chunks_count`, `status`, `created_at` + extended RAG columns (`approval_status`, `ingestion_status`, `ingestion_error`, `content_sha256`, `page_count`, `language`, `tags`, `description`, `storage_provider`, `storage_key`, `approved_by`, `approved_at`, `updated_at`).
- `ai_logs` (`config/db.js`): `id`, `user_id`, `lead_id`, `module`, `model`, `prompt`, `response`, `tokens_used`, `prompt_tokens`, `completion_tokens`, `estimated_cost`, `status`, `error_message`, `created_at`.
- `chat_leads` (`config/db.js`): `id`, `name`, `whatsapp_number`, `lead_score`, `category`, `priority`, `appointment_date`, `appointment_type`, `extracted_json`, `created_at`.
- `app_users` (`authUsersRoutes.js`): `id`, `name`, `email` (UNIQUE), `password_hash` (`<salt>:<hash>`), `role` (`Admin` | `User`), `status` (`Active` | `Inactive`), `avatar`, `last_login`, `created_at`.
- `patient_feedback` (`platformRoutes.js`): `id`, `name`, `email`, `rating`, `category`, `message`, `status` (`new` | `reviewed` | `resolved`), `admin_notes`, `created_at`.
- `admin_settings` (`platformRoutes.js`): `id` (PK, row `1`), `settings_json` (`LONGTEXT`), `updated_by`, `updated_at`.
- `admin_activities` (`platformRoutes.js`): `id`, `action`, `target`, `category`, `status`, `actor`, `created_at`.
- `patient_profiles` (`portalRoutes.js`): `email` (PK), `full_name`, `emergency_contact`, `settings_json`, `updated_at`.
- `patient_conversations` (`portalRoutes.js`): `id` (PK), `user_email`, `title`, `category_name`, `preview`, `messages_json` (`LONGTEXT`), `created_at`, `updated_at`.
- `patient_reports` (`portalRoutes.js`): `id` (PK), `user_email`, `title`, `category`, `severity`, `summary_text`, `report_json` (`LONGTEXT`), `created_at`.
- `clinical_categories` (`categoriesRoutes.js`): `id` (PK), `title`, `badge`, `description`, `tags_json`, `sub_items_json`, `is_main`, `sort_order`, `is_active`, `created_at`, `updated_at`; `section` (`life-stage` | `library`) and `image_url` after `migrate_category_tiles.js`.
- `category_images` (`migrate_category_tiles.js`): `category_id` (PK), `mime_type`, `data` (`MEDIUMBLOB`, max 1 MB), `updated_at`.

## 2. Migration Scripts (`backend/scripts/`)
1. **`migrate_rag_knowledge_base.js` (`--apply` | dry-run default) — Applied locally:**
   - Adds extended RAG columns + `idx_docs_approval_ingestion` to `documents`.
   - Creates `document_pages`, `document_chunks` (with `FULLTEXT INDEX ft_chunk_search (title, card_id, content)`), `clinical_cards` (with `FULLTEXT INDEX ft_card_search`), and `document_approval_history`.
   - Foreign keys use `ON DELETE RESTRICT`; `deleteDocumentById()` deletes children in transactional order before `documents`.
2. **`migrate_real_auth.js` (`--apply` | dry-run default) — Applied locally:**
   - Creates `real_users` (`id`, `name`, `email` UNIQUE, `google_sub` UNIQUE, `password_hash`, `role` `user`/`admin`, `auth_provider`), `real_revoked_tokens` (`jti`, `expires_at`), and `real_auth_rate_limits` (`attempt_key`, `failure_count`, `window_start`, `locked_until`).
3. **`migrate_category_tiles.js` (`--apply` | dry-run default):**
   - Adds `clinical_categories.section` / `image_url`, creates `category_images`, and adds the six life-stage landing tiles as categories. Until applied, the website shows its built-in tiles.
4. **`backfill_embeddings.js`:**
   - Populates `document_chunks.embedding_json` and `embedding_model` for approved chunks where `embedding_json IS NULL` when `EMBEDDING_API_KEY` is configured.
