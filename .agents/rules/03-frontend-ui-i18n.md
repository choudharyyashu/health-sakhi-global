---
trigger: model_decision
description: Apply when editing React components, Tailwind styles, translations, categories, or Admin UI in frontend/src/.
---

# Frontend UI, Theme & Localization Rules

1. **Theme:** Use SeaGreen (`#2E8B57`, hover `#247147`) primary accents with white (`bg-white`) / dark (`#0B132B`, `#0F1C36`) surfaces across all pages.
2. **6-Language Parity:** Update `EN`, `HI`, `MR`, `GU`, `BN`, and `AR` in `frontend/src/i18n/translations.js` whenever adding UI text, and preserve `dir="rtl"` for `AR`.
3. **Dynamic Categories:** Route built-in category localization through `localizeCategories()` in `ExploreCategories.jsx` so both Landing Page and `MinimalSidebar.jsx` translate while keeping Admin-custom categories intact.
4. **Clinical Persona & Terminology:** Keep Dr. Pratap Madhukar's human physician consultation voice and `"Human Digital Medical Guidance"`; avoid visible `"triage"`/`"triaging"` or `"AI Avatar"` text in UI.
5. **Verify Build:** Always run `cd frontend; npm run build` after frontend edits.
