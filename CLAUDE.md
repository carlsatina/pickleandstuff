# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start Vite dev server with hot reload
npm run build    # Production build → /dist
npm run preview  # Preview production build locally
```

No linting, testing, or type-checking tools are configured.

## Architecture

PicklePrime is a Vue 3 + Vite single-page e-commerce app for pickleball gear. Frontend-only — no backend, no cart/checkout (marked "Coming Soon"). Prices are in Philippine Peso (₱).

**Routing:** Three views managed by vue-router (`src/router/index.js`):
- `HomeView.vue` — Hero, featured products, categories, best sellers
- `ShopView.vue` — Product grid with sidebar filters (price, brand, skill level, type), sorting, and product comparison (max 3)
- `ProductView.vue` — Image gallery with hover zoom, variant selection, specs tabs, reviews

**Data:** All product and category data lives in `src/data.js` as static exports (`featuredProducts`, `categories`). No global state manager (no Pinia/Vuex) — state is local `ref()` per component.

**Styles:** Single global CSS file at `src/assets/styles.css` (~860 lines) using CSS custom properties for theming (`--primary: #184d3b`, `--accent: #f4c857`). Plain CSS, no preprocessor. Fonts: Manrope (body) and Sora (headings) from Google Fonts.

**Reusable component:** `ProductCard.vue` is used across Home and Shop views — accepts product data props and emits compare toggle events.
