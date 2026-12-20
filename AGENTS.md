# Gavel Auction Platform

## Overview
Full-stack online auction platform (React + Vite frontend, Python FastAPI + SQLite backend with WebSocket live updates).
Note: `README.md` is outdated (from an earlier static HTML/CSS version) — follow the actual `source/` and `backend/` structure below.

## Commands
- Frontend dev server: `npm run dev` (proxies `/api`, `/uploads`, and `/ws` to `http://127.0.0.1:8000`)
- Frontend production build: `npm run build`
- Backend server (Windows): `npm run backend` (runs FastAPI via `uvicorn` on `127.0.0.1:8000`)

## Project Structure
- `source/pages/` — route page components (`Home.jsx`, `AddLot.jsx`, `AuctionDetail.jsx`, etc.)
- `source/components/` — reusable UI components (`CategoryGrid.jsx`, `LotCard.jsx`, `Layout.jsx`, etc.)
- `source/context/` — React state (`LotContext.jsx` syncs lots via `/api/lots`, WebSocket `/ws`, and `localStorage` key `gavel_lots`)
- `source/i18n/` — `I18nContext.jsx` (`t("key")` hook) with translations in `source/data/lang/{hy,en,ru}.json`
- `source/styles/` — shared styles in `common.css` plus one CSS file per page
- `source/data/` — seed JSON files (`categories.json`, `lots.json`, `users.json`)
- `backend/` — FastAPI (`main.py`), SQLite setup/seeding (`db.py`), database (`gavel.db`), uploaded images (`uploads/`)
- `public/images/` — static images (category images in `public/images/categories/`)

## Conventions & Rules
- Use existing CSS classes and variables from `source/styles/common.css` and page stylesheets; avoid inline styles unless dynamic.
- When adding visible UI text, add translation keys to **all 3** files: `source/data/lang/hy.json`, `en.json`, and `ru.json` (default language is `hy`).
- Categories in `CategoryGrid.jsx` come dynamically from `source/data/categories.json` (no need to edit `Home.jsx` to add a category).
- Keep edits minimal and scoped to the task. Verify frontend changes with `npm run build`.

## Important Gotchas
- `backend/db.py` only seeds `lots.json` / `users.json` when the SQLite tables in `backend/gavel.db` are empty. Editing `source/data/lots.json` will not update an existing `backend/gavel.db`.
- Do not delete `backend/gavel.db` or run destructive git commands (`git reset --hard`, etc.) without asking first.
- Keep secrets/keys out of code and never modify files under `backend/.venv/`.
