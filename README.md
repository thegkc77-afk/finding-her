# Finding Her

A bouquet you send as a link. Pick the flowers, wrap them, write the note; she taps the link and the bouquet opens flower by flower, with your letter underneath.

Live: https://files.instinct.com/0e6iranbnak8-finding-her

## What is in it

- **Landing page** (`/`) — what it is, three real example bouquets you can open, and how it works in three steps.
- **Builder** (`/create`) — 21 hand-drawn flower types, 9 foliage, 14 wrap papers, 12 ribbons. Drag a stem to move it, tap to remove it. Add a photo if you want one inside the link.
- **Preview** — see the reveal exactly as she will before you make the link.
- **Share block** — the link, a copy button, and a line to paste into WhatsApp or Instagram with it (English or Hinglish).
- **Gift** (`/g/<payload>`) — the sealed envelope, the tap, the bloom, the letter.

Every flower, leaf, wrap and ribbon is drawn in SVG in this repo. There are no photos or bitmap art.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
npm run preview  # serve the build
```

React 18 + TypeScript + Vite. No backend, no database, no accounts.

## How a gift link works

The whole bouquet — stems, wrap, ribbon, names, note and an optional small photo — is packed into the part of the URL after `/g/`. Nothing is stored on a server, so a link never expires and nobody needs an account to open it.

A long note makes a long link: a 74-character note produced a 560-character link. It still fits in a WhatsApp message, and the builder shows the link's size as you write.

Routes live in the URL hash (`#/`, `#/create`, `#/g/<payload>`) so one page serves all three; `vercel.json` rewrites deep paths back to `index.html`.

## Layout

```
src/
  landing/    landing page and the example bouquets
  builder/    the builder, palette, preview and share block
  gift/       the sealed envelope and the reveal
  bouquet/    the drawing: catalog of flowers/foliage/paper/ribbon, Flower, Bouquet
  lib/        payload packing, photo shrinking, hash router
  brand/      the wordmark
  photos/     social card image
  fonts/      Kalam, bundled so the page needs no external font
```

`src/shims/instinct-files.tsx` is a local stand-in for the small platform package the hosted copy runs inside; `vite.config.ts` aliases that import to it so the app also runs on its own.
