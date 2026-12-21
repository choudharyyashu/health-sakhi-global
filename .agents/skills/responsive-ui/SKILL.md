---
name: responsive-ui
description: >-
  Responsive UI, SeaGreen theme, and 6-language RTL styling workflow for Health
  Orbit Pro™. Use when creating or updating React components, Tailwind layouts,
  modals, or localization in frontend/src/.
---

# Responsive UI Skill

1. **Theme Consistency:** Use SeaGreen (`#2E8B57`, hover `#247147`) primary accents with `bg-white` / dark (`#0B132B`, `#0F1C36`) cards.
2. **Mobile & Desktop Breakpoints:** Use Tailwind responsive prefixes (`sm:`, `md:`, `lg:`) with `overflow-x-auto` for tables/tab strips and `max-h-[90vh] overflow-y-auto` for modals.
3. **6-Language & RTL Support:** Wrap all visible copy in `t(section, key, fallback)` from `useLanguage()`, update all 6 locales (`en`, `hi`, `mr`, `gu`, `bn`, `ar`) in `translations.js`, and avoid layout assumptions that break `dir="rtl"`.
4. **Category Localization:** If displaying clinical categories, pass them through `localizeCategories(list, t)` from `ExploreCategories.jsx`.
5. **Verify:** Run `cd frontend; npm run build` and check for zero missing imports or build warnings.
