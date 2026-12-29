# Finding Her

A digital bouquet you send as a link.

Pick the flowers, wrap them, write the note, and send her a link. She taps it, the envelope opens, and the bouquet builds itself flower by flower before her note appears. No signup, no price, nothing to install — the message and the occasion are the point, the bouquet is how it arrives.

**Live:** https://thegkc77-afk.github.io/finding-her/

- **Product spec:** [`PRD.md`](./PRD.md) — the purpose, the full flow, every section, the design system, the flower-art standard, the build rules, and what is next. Read it before changing anything.
- **Image credits:** `CREDITS.md` (added with the photography pass) — source, author and licence for every photograph in the repo.

## Stack

React 18 + TypeScript + Vite 5. No backend, no database, no accounts: a gift is encoded into the link itself (`#/g/<payload>`), so there is nothing to host or expire.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:5173/
```

Node 18+ and npm. `npm run dev` serves at the server root; production builds use the `/finding-her/` base path that GitHub Pages needs (see `vite.config.ts`).

```bash
npm run build        # type-check-free Vite build into dist/
npm run preview      # serve the built output locally
```

## Deploy

The site ships from **GitHub Pages**, source `main` → `/docs`, HTTPS enforced.

`docs/` is committed build output. Publish a change with:

```bash
npm run build
rm -rf docs && cp -r dist docs && touch docs/.nojekyll
git add -A && git commit -m "…" && git push origin main
```

Pages rebuilds from `main` within a minute. Never hand-edit `docs/`, and keep `docs/.nojekyll` — without it Pages runs the output through Jekyll.

## Layout

```
src/landing/     landing page, categories, seasonal panel, petals
src/builder/     the bouquet builder
src/gift/        the gift page the recipient opens
src/bouquet/     flower art, bouquet composition, catalog (flowers, wraps, ribbons)
src/lib/         hash router, gift payload encode/decode, photo downscale
src/fonts/       self-hosted Cormorant Garamond, Plus Jakarta Sans, Kalam
docs/            built output served by GitHub Pages
```

## Rules this project holds itself to

- No payment, checkout or price anywhere. Free end to end.
- No accounts, no backend, no third-party services at runtime.
- No branding other than the site's own.
- Phone first: every screen is checked at 390px.
- Bundled assets only — nothing hotlinked.
