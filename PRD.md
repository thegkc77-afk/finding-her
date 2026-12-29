# Finding Her — product requirements

A digital bouquet you send as a link. He picks the flowers, wraps them, writes a note, and gets a link. She taps the link and the bouquet opens flower by flower, then the note, then the date it was made for.

This is the durable spec. If you are picking this project up cold, read this file top to bottom before changing anything, then follow "Build rules" exactly.

- **Live site:** https://thegkc77-afk.github.io/finding-her/
- **Repo:** https://github.com/thegkc77-afk/finding-her (public, deploys from `main` → `/docs`)
- **Stack:** React 18 + TypeScript + Vite 5. No backend, no database, no accounts.
- **Status:** built and live; flower realism is the open quality gap (see "Flower art standard").

---

## 0. Purpose — read this first

**Finding Her exists so one person can send a message to someone they love, on an occasion that matters, and have it land as a moment rather than a text.**

The bouquet is the wrapper. The message and the occasion are the point. A boy who cannot find words for his girlfriend who is upset with him (roothi hui), a friend who wants to say sorry properly, someone saying Happy New Year or Happy Valentine's or happy birthday to the person they are seeing, someone asking will you be mine — the site gives each of those a shape: a bouquet they built, a note in their own words, and a link that opens like a gift.

So this is **not a shop, and it must never read as one.** It is a way to send a bouquet-as-message. Success is not a purchase. Success is the recipient opening the link and feeling something: this was made for me, by someone who thought about me.

That framing decides the rest of this document:

- Every flow ends with the recipient reading a personal message. The bouquet is the entrance to the message, never the deliverable on its own.
- Categories are emotional moments, not product types: Valentine's, birthday, New Year, she is upset, sorry, miss you, anniversary, will you, thank you, congrats, get well.
- The craft bar is "it needs no asking — it blows people away": the flowers have to look real, the note has to feel handwritten for them, and the opening has to feel like unwrapping something.
- Free, no signup, no price, no checkout — a gift link cannot ask the person receiving it for anything.

## 0.1 The UI bar

**The interface is the product.** Every screen is judged as design work, not as a template with content poured in: a different level of UI, the kind that makes someone stop and look before they read a word.

The standing test for any screen, before it ships:

1. **Would a stranger screenshot it?** If the hero, the builder stage or the opened gift does not look good enough to screenshot, it is not done.
2. **Does it have one clear focal point,** with everything else deliberately quieter? Type, colour, space and motion all point at the same thing.
3. **Does it feel made by hand for this moment,** not assembled from a kit? Custom detail (the note, the wrap, the seal, the caption handwriting) beats another card grid.
4. **Is every state designed?** Empty, half-built, complete, opening, opened, error, and the phone at 390px. No default browser controls, no unstyled fallback, no "it works but looks unfinished".
5. **Does the motion carry the feeling** at the timings in section 4, and stop for anyone who asked it to?
6. **Nothing on screen is filler.** No placeholder copy, no lorem, no decorative element that means nothing.

This bar outranks speed. If a screen cannot be made to this standard in the time available, ship fewer screens and say what is unfinished rather than shipping a plain one.

## 0.2 The recipient experience is the product

The single most important screen in this project is the one the recipient opens. Everything else exists to produce it. The bar: she should screenshot it and send it to someone.

The flow, in order (from the reference the owner sent on 30 Dec):

1. **The landing moment.** Cream page. `FOR <HER NAME>` in small caps, then a big serif line: "Someone made something for you." Below it, a wax-sealed cream envelope lying on the paper, with "Tap to open" under it. A thin top bar carries a small round close button, a pill button, and a sound toggle. Keep a slot in that top bar for a future price/CTA pill: **leave it empty and build no price, no checkout, no payment — free end to end.**
2. **Tap to open.** The page becomes the bouquet itself: a photograph of a real arrangement — blooms, gypsophila, eucalyptus, kraft paper, a satin ribbon bow — on a cream ground with petals drifting down.
3. **Tap a flower.** Individual blooms carry separate short messages from the sender, revealed on tap. Script line above: "Tap a flower — some of them have something to say." A row of small progress dashes shows how many she has found. A quiet "I've seen enough — continue" sits under the bouquet.
4. **One more thing.** A near-empty page: "One more thing…", then "Keep this bouquet. Come back whenever you need a little reminder." and a pill: "Send something back".
5. **Sound.** A toggle in the top bar, on the gift page and the builder: music and small sounds on open and on each flower tap. Default off until she taps, never autoplay-blasted.

Data implication: a gift is no longer one note. Each placed bloom can carry an optional short message (a line or two), plus the main note. The payload has to hold a list of `{flowerIndex, text}` and stay inside the link length limit — so per-flower messages are short, and the photo stays a small thumbnail. If the payload overflows, drop per-flower messages before dropping the main note.

## 0.3 The builder (structure to match)

Desktop is a real two-column layout, not a stretched phone column: **preview sticky on the left** in a soft blush panel with a summary line above it ("Your bouquet · 11 stems · Blush wrap"); **the picker in the right column**.

Picker, top to bottom:
- Preset chips: Surprise me, then occasion presets (New Year, Minimalist, Romance/Valentine's, Birthday, Thank you, Sorry).
- Flower grid: photographic blooms, per-flower count badges, a minus badge on picked ones, and a counter line ("11 / 11 flowers — tap a flower to swap").
- Wrap, then Greens (with a **Mix** option and a minus), then Ribbon and a row of colour swatches.
- **No credits, no premium tier, no paywall.** Ignore that part of the reference entirely.
- The card step already exists and is structurally right: The card, FOR / FROM, the note with a character counter, Add a photo, The link. Keep it.

Props rule: the blooms are photographic, so the wrap and ribbon must be photographic or photographic-grade. A drawn prop under a photographed bloom breaks the illusion. The reference bouquet is kraft paper with a satin bow — build that. A vase is only acceptable if a photographic vase can be composited to the same standard; otherwise drop the vase and keep the wrap.

## 1. What it is and who it is for

Finding Her is a free, no-signup bouquet builder and gifting page, in the visual class of premium florist sites (dmplease.com, bouquetlink.com, mybouquet.io were the reference brief). The audience is one person sending to one person: a boyfriend building a bouquet for his girlfriend, a friend saying sorry, someone saying thank you. It is romantic and warm, not corporate and not cute.

The promise in one line: **pick the flowers, wrap them, write the note, send the link.**

Everything the recipient sees is a keepsake page, not a shop page. There is nothing to buy, no price anywhere, no cart, no checkout, no payment code of any kind. That is a product rule, not a current limitation.

The owner's bar, in his words: someone seeing the site should say "I have to send this to her", and the flowers should look real enough that it reads as a florist, not an illustration.

---

## 2. User flow, end to end

**Sender**

1. Lands on `/` — hero, the class of the site, one primary call to action: build a bouquet.
2. Picks an occasion (11 categories) or goes straight to the builder. An occasion opens the builder with a matching starter bouquet already in place.
3. In the builder: picks flowers and greens from chips, taps a chip or drags a stem onto the stage, moves and rotates what is placed, changes the wrap paper and the ribbon, watches the bouquet and a one-line summary update live.
4. Writes the note (to, from, message), optionally adds a photo, picks the occasion tag.
5. Taps create → the payload is encoded into the link itself. No server, no storage, nothing to expire.
6. Copies the link and sends it however he wants (WhatsApp, iMessage, anywhere).

**Recipient**

1. Opens `…/#/g/<payload>`.
2. Sees a sealed envelope on a warm midnight-and-gold panel: the occasion, "a bouquet is waiting for you", a tap prompt.
3. Taps to open: the envelope opens and the bouquet builds itself on screen flower by flower, then the wrap, then the note card, then the signature.
4. Can open the note, look at the photo if there is one, and go build her own (soft link back to the builder). Nothing else is asked of her. No signup, no reply required.

**Gift link shape** — the payload lives in the hash so it survives static hosting:
`https://thegkc77-afk.github.io/finding-her/#/g/<payload>`

Routes (hash router, `src/lib/router.tsx`):

| Route | Page |
| --- | --- |
| `#/` | landing |
| `#/create` (optionally `#/create?o=<occasion>`) | builder |
| `#/g/<payload>` | gift page |

The query string is stripped before matching (`path.split('?')[0]`); without that, occasion links fall through to the landing page.

---

## 3. Pages and sections

### 3.1 Landing (`src/landing/Landing.tsx`, `landing.css`)

| Section | Purpose |
| --- | --- |
| Nav | Wordmark, links to the builder and the sections, one primary pill. Sticky, translucent cream. |
| Hero | The whole class of the site in one screen: eyebrow badge, two-line headline with the second line in an italic rose→peach gradient, one paragraph, primary burgundy pill + ghost pill, the bouquet on a lit blush stage with a soft sway, three tilted polaroids with handwritten captions (desktop only), drifting petals behind. |
| New Year panel | Seasonal panel: warm midnight ground, gold type, its own small motion (twinkling stars). Kept as a seasonal moment, not the site's main colour. |
| Categories | 11 occasion tiles as pastel cards (blush / peach / lavender cycle), each opening the builder with a matching starter. |
| Examples | A sample bouquet card with a note, showing what the recipient gets. |
| How it works | Three short steps, plain language. |
| Close card + footer | The one dark moment: deep plum card with the closing call to action, then the footer. |

Rules for this page: nothing on it may say "Instinct", "made for", "powered by", or show any agent branding. The footer carries the site name and a plain line about what it is.

### 3.2 Builder (`src/builder/Builder.tsx`)

Left: live stage (blush radial panel) with the bouquet, the wrap, the ribbon, and a summary line under it ("10 stems · Cream wrap · Ruby ribbon"). Right: tabs and pickers.

- Tabs: Flowers / Greens, then Wrap, Ribbon, Note.
- Chips carry a small drawn preview and a count badge of how many are placed.
- `Surprise me` builds a random but tasteful bouquet (stems, wrap, ribbon) in one tap.
- Placed stems can be dragged; drag is on the stage, not the chip.
- `Start over` clears to the occasion starter.
- Note tab: to, from, message, optional photo, occasion tag.
- Create produces the link with a copy button; the link is the only output.

### 3.3 Gift page (`src/gift/Gift.tsx`)

Sealed envelope state → tap → opening sequence → bouquet assembled flower by flower → note card → signature. Warm midnight ground with gold accents, deliberately darker than the rest of the site so opening it feels like a moment.

Photo upload is optional and must degrade honestly: the payload has a size ceiling, so a large photo is downscaled before it is encoded, and if it still does not fit the UI says so plainly instead of producing a broken link.

---

## 4. Design system

Tokens live in `src/style.css` (base) and are overridden in `src/landing/landing.css` (the current direction, sections marked REFERENCE PASS / REFERENCE PASS 2 / MOTION). **The landing.css values win.** Keep new work on these tokens.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| ground | `radial-gradient(130% 70% at 50% -8%, #ffe4e9 0%, #fff0e6 36%, #fff8f2 68%, #fdf3f6 100%)` | page ground |
| `--fh-ground` / `--fh-cream` | `#fff8f2` | page base |
| `--fh-cream-2` | `#fff2ea` | secondary surface |
| `--fh-plum` / ink | `#2e1c24` | headings, body ink, dark cards |
| `--fh-plum-2` | `#4a2436` | dark card gradient end |
| `--fh-rose` | `#d8456b` | accent, eyebrow dot, gradient start |
| `--fh-peach` | `#f0865e` | gradient end |
| burgundy primary | `linear-gradient(168deg, #8b2740 0%, #6f1f33 100%)` | primary buttons |
| burgundy hover | `linear-gradient(168deg, #9b2f4a 0%, #7a2439 100%)` | primary hover |
| ink 2 / ink 3 | `rgba(46,28,36,0.7)` / `0.46` | secondary text, rules |
| rule | `rgba(46,28,36,0.13)` | borders, dividers |
| gold (New Year, gift) | `#d8b968`, `#bd9a45` | seasonal + gift accents |

Pastel category tiles cycle blush (`#ffe4e9`-family), peach (`#fff0e6`), lavender (`#f3ecfa`) on cream, radius 22px.

### Type

- Display: **Cormorant Garamond** (self-hosted woff2 in `src/fonts`, `fonts.css`). Headline scale: hero clamp to ~64–88px on desktop, ~40–44px at 390px, weight 500, letter-spacing about `-0.015em`, line-height 0.98–1.02.
- Text/UI: **Plus Jakarta Sans** (self-hosted). Body 15–16px, line-height 1.6; eyebrows 10.5px, letter-spacing `0.2em`, uppercase.
- Handwriting: **Kalam**, only for polaroid captions and note-card handwriting.
- Never load fonts from a CDN; page CSS cannot use `data:` font URLs, so the woff2 files ship with the build.

### Layout and spacing

- Max content width 1120px, side padding 20px mobile / 32px desktop.
- Vertical rhythm in multiples of 4; section padding 64–96px desktop, 44–56px mobile.
- Cards radius 18–24px, pills 999px. Shadows are soft and low-contrast: `0 18px 34px -18px rgba(111,31,51,0.7)` on primary buttons, `0 30px 60px -44px rgba(74,30,44,0.5)` on the stage.
- Phone first: everything must work at 390px width; the hero caps its height in px because `100svh` collapses inside the hosted viewer.

### Motion

| What | Timing | Easing |
| --- | --- | --- |
| Hero entrance (`fhRise`) | 0.6s, staggered 0 / 0.08s / 0.16s / 0.2s (eyebrow, headline, paragraph, buttons, art) | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Section reveal on scroll (`data-reveal` observer) | 0.6s, once per section | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Button press/hover | `transform 0.14s`, colour/shadow 0.24s | `cubic-bezier(0.34, 1.4, 0.64, 1)` (slight overshoot) |
| Card hover lift | 4px, 0.2–0.24s | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Chip press | `transform 0.16s` | `cubic-bezier(0.34, 1.4, 0.64, 1)` |
| Polaroid drift | 12s loop, ±6px, ±1.5deg | `ease-in-out` |
| Stage sway | 9s loop | `ease-in-out` |
| Petals | slow drift, behind content only | linear/ease-in-out |
| Envelope open, stem-by-stem assembly | sequential, ~120ms per stem | ease-out |

Animated: hero entrance, section reveals, button and card hover/press, polaroid drift, stage sway, petals, New Year twinkle, gift opening sequence.
Not animated: body text, nav, form fields, the category grid as a whole, anything that would move while someone is reading or typing. Nothing loops except the ambient drift/sway/petals.
All of it is disabled under `prefers-reduced-motion: reduce`.

---

## 5. Categories (11)

The set is the emotional moments people actually send flowers for, in the owner's own framing:

**Valentine's** (coming up — the seasonal lead), **Birthday**, **New Year**, **She's upset** (roothi hui — the make-up bouquet), **Sorry**, **Missing you**, **Anniversary**, **Will you**, **Thank you**, **Congrats**, **Get well soon**.

Each category defines a starter bouquet and a short line of copy (`src/landing/occasions.ts`), and each one opens the builder with that starter already in place. The count mirrors the reference sites' category structure — that is deliberate; do not trim it to a "cleaner" six. Categories are emotional entry points, never products: no prices, no tiers, no packages.

## 6. Builder behaviour

- Catalog: 21 flowers and 9 greens (`src/bouquet/catalog.ts`), 14 wraps, 12 ribbons.
- A bouquet is an array of stems: `{ f: flowerId, x, y, r, s }` in a 300×300 stage coordinate space (`STAGE` in `catalog.ts`), drawn by `Bouquet.tsx` over the wrap paper, with the ribbon at the bind point.
- Tap a chip to add a stem at a sensible position; drag a placed stem to move it; the stage clamps stems to the paper.
- Wrap and ribbon are single-select. The summary line always reads `<n> stems · <Wrap> wrap · <Ribbon> ribbon`.
- `Surprise me` composes from a curated palette rather than pure random, so it never looks wrong.
- The payload is versioned (`src/lib/payload.ts`); old links must keep opening. Unknown flower ids fall back rather than throwing.

---

## 7. Flower art standard

**What "realistic" means here.** At the size the bouquet is shown (hero stage and gift page), a viewer should read real flowers: varied petal tone within one bloom, light falling consistently from the upper left, soft occlusion where petals and leaves overlap, believable stems and greens, and a cast shadow that grounds the bouquet. Not clip-art, not flat fills, not one colour per flower.

**The gap.** The current art is hand-drawn SVG with a shading pass (`src/bouquet/Flower.tsx`). It is clean and it moves well, but at hero size it still reads as illustration, and the reference sites' flowers are photographic. The owner's verdict on an earlier version was "realistic nahi lag raha".

**Route chosen: photography, not painting.** Painting 21 flowers and 9 greens to photographic fidelity in SVG will still read as illustration at this size, so the imagery moves to real flower photography:

1. Source properly licensed free photography (CC0 / public-domain / CC-BY from Wikimedia Commons; no generated images, ever — the owner rejects anything that looks AI-made).
2. Download the originals into the repo (never hotlink) and keep a `CREDITS.md` with source URL, author and licence for each file.
3. Cut out single blooms and greens on transparent backgrounds, normalise them (one warm grade, one light direction, consistent scale), and let the builder composite them exactly as it composites the drawn stems today — so hero, examples, categories, gift page and builder all share one visual system.
4. Use full bouquet photographs only where a single still image is enough (an example card), never as the live preview.
5. Wrap paper, ribbon and the stage stay drawn: paper and ribbon are texture, and they must change with the picker.

Status: sourcing in progress. Fallback if a coherent photographic set cannot be assembled: keep the drawn art but raise fidelity per bloom (multi-stop petal gradients, edge highlights, occlusion shadow) and say so in the PRD rather than shipping a mismatch of photos and drawings.

---

## 8. Build rules

1. **No payment, no checkout, no price, anywhere.** No cart, no wallet, no donation link. Free end to end.
2. **No Instinct branding** and no agent/assistant branding anywhere in the site, the code comments, or the meta tags. The site is the owner's.
3. **Everything lives in this repo and ships from GitHub Pages.** No Vercel deploys, no other host, no external preview links for this project. `main` → `/docs` is the only deployment path.
4. **No accounts, no backend, no third-party runtime services.** The link is the database.
5. **Phone first.** Every screen must be checked at 390×844 before it is called done.
6. **No stock-feel imagery and no AI-generated imagery.** Photography must be properly licensed and credited.
7. **Do not rewrite history** on `main`, and do not force-push.
8. Assets are bundled, not hotlinked. The page must work with no network beyond the site itself.

---

## 9. Repo layout

```
index.html            app shell
vite.config.ts        base path for Pages + @instinct/files shim alias
src/main.tsx          mount
src/App.tsx           hash router switch
src/lib/router.tsx    hash router (strips query before matching)
src/lib/payload.ts    encode/decode gift payload (versioned)
src/lib/photo.ts      photo downscale before encoding
src/lib/short.ts      optional link shortening (fails honestly)
src/landing/          Landing.tsx, landing.css, occasions.ts, samples.ts, NewYear.tsx, Petals.tsx
src/builder/Builder.tsx
src/gift/Gift.tsx
src/bouquet/          Flower.tsx (SVG blooms), Bouquet.tsx (composition + wrap), catalog.ts
src/brand/            Wordmark.tsx, SiteHeader.tsx
src/fonts/            self-hosted woff2 + fonts.css
src/photos/           bundled images (social card)
src/shims/            local stand-in for the hosted viewer package
docs/                 built output that GitHub Pages serves (committed)
```

`docs/` is generated: `npm run build && rm -rf docs && cp -r dist docs && touch docs/.nojekyll`. Never hand-edit it.

## 10. Deployment

GitHub Pages, source: branch `main`, folder `/docs`, HTTPS enforced. Build output uses base `/finding-her/`. `.nojekyll` must stay in `docs/`.

## 11. Done

- Hash router with landing, builder and gift routes; occasion deep links.
- Landing rebuilt in the reference direction: cream-blush ground, gradient serif hero, pastel category tiles, polaroids, drifting petals, burgundy pills, section reveals.
- 11 categories with starters.
- Builder: 21 flowers + 9 greens, 14 wraps, 12 ribbons, tap-to-add, drag-to-place, count badges, summary line, Surprise me, Start over, note + optional photo.
- Gift page: envelope, tap-to-open, flower-by-flower assembly, note card.
- Link payload in the hash; no backend.
- Responsive down to 390px; reduced-motion support.
- Live on GitHub Pages at the URL above.

## 12. Next

1. **Flower realism (highest value).** Execute the photography route in section 7: licensed sources → local originals → cut-outs → composite through the builder → verify the hero reads as real at 390px.
2. Apply the photographic stems to the category tiles and the example card.
3. Second-pass craft: hover states on every interactive element, focus rings, a real 404/fallback route, and a share card image that matches the new art.
4. Gift page polish: timing of the stem-by-stem open, the note card's reveal, and a graceful state for a corrupted or truncated link.

## 13. Open questions

- Which flowers must be in the photographic set? A smaller, better set (12–14 blooms) beats a full 21 in mixed quality; the catalog can shrink, and old links fall back safely.
- Does the owner want the New Year panel to stay seasonal or rotate to whatever occasion is nearest?
- Does he want the sender's photo to stay optional, given the link size ceiling?
- Should the gift page offer a short reply ("send one back") or stay a one-way keepsake?
