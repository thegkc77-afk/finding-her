// The bouquet painter.
//
// One canvas draws the whole bunch: stems, paper, flowers, ribbon. Every layer is
// painted in stage units into a single surface, so the depth order is real and a
// flower can sit behind the paper and in front of a stem at the same time.
//
// The realism rules this file enforces, in drawing order:
//   1. Every stem starts inside one knot and is drawn before the paper, so the
//      paper closes over the stems and nothing green shows below the tie.
//   2. Flowers are painted in depth order (higher on the stage first), so a lower
//      head always overlaps the one above it.
//   3. Every head carries a soft contact shadow, so it sits on the bunch instead
//      of floating on it.
//   4. Every photograph is pushed through the same light before it is drawn: one
//      warm highlight from the upper left and one shade into the lower right. That
//      shared light is what stops a set of separate photographs reading as
//      separate photographs.
//
// Nothing here is drawn from a template or pre-composed: the same ~20 cut-outs
// are painted in a new arrangement every time the composition changes.

import {
    STAGE,
    COLOURS,
    type Composition,
    type Item,
    flowerById,
    foliageById,
    isFoliage,
    ribbonById,
    vesselById,
} from './palette';
import { bloomLayer, SPRAY_PHOTOS } from './photos';
import paperGrainSrc from '../photos/paper-kraft.webp';

/* ------------------------------------------------------------------ images */

const images = new Map<string, HTMLImageElement>();
const waiting = new Map<string, Set<() => void>>();
const loading = new Set<string>();
const failed = new Set<string>();

/**
 * Fetch a cut-out once. A caller that needs to know when it lands hands in a
 * callback; every callback for that image is called the moment it decodes, so a
 * late photograph repaints the canvas exactly once.
 */
function image(src: string, onReady?: () => void): HTMLImageElement | null {
    const hit = images.get(src);
    if (hit) return hit.complete && hit.naturalWidth > 0 ? hit : null;
    if (onReady) {
        const set = waiting.get(src) ?? new Set();
        set.add(onReady);
        waiting.set(src, set);
    }
    if (loading.has(src) || failed.has(src)) return null;
    loading.add(src);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
        images.set(src, img);
        loading.delete(src);
        const set = waiting.get(src);
        waiting.delete(src);
        set?.forEach((fn) => fn());
    };
    img.onerror = () => {
        loading.delete(src);
        failed.add(src);
        waiting.delete(src);
    };
    img.src = src;
    return null;
}

/** Pre-load everything a composition needs, so the first paint is not a flash of stems. */
export function preload(comp: Composition) {
    for (const item of comp.items) {
        const src = layerFor(item)?.src;
        if (src) image(src);
    }
    image(paperGrainSrc);
}

/* ------------------------------------------------------------------- light */

/**
 * The shared light. Every cut-out goes through this once and the result is cached,
 * so all flowers in every bouquet are lit from the same corner with the same
 * contrast. A colour we have no photograph of is recoloured here too, by taking
 * the hue and keeping the photograph's own luminance.
 */
const graded = new Map<string, HTMLCanvasElement>();

function gradedLayer(img: HTMLImageElement, tint?: string): HTMLCanvasElement {
    const key = `${img.src}|${tint ?? ''}`;
    const hit = graded.get(key);
    if (hit) return hit;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);

    if (tint) {
        // 'color' keeps the photograph's light and shadow and takes the new hue
        g.globalCompositeOperation = 'color';
        g.fillStyle = tint;
        g.fillRect(0, 0, w, h);
        // the colour pass also paints the transparent surround, so put the alpha back
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(img, 0, 0);
    }

    // one light from the upper left, one shade into the lower right
    g.globalCompositeOperation = 'source-atop';
    const lit = g.createRadialGradient(w * 0.3, h * 0.24, 0, w * 0.3, h * 0.24, Math.max(w, h) * 0.85);
    lit.addColorStop(0, 'rgba(255, 247, 228, 0.26)');
    lit.addColorStop(0.55, 'rgba(255, 247, 228, 0.06)');
    lit.addColorStop(1, 'rgba(255, 247, 228, 0)');
    g.fillStyle = lit;
    g.fillRect(0, 0, w, h);

    const shade = g.createRadialGradient(w * 0.86, h * 0.92, 0, w * 0.86, h * 0.92, Math.max(w, h) * 0.95);
    shade.addColorStop(0, 'rgba(34, 16, 8, 0.3)');
    shade.addColorStop(0.5, 'rgba(34, 16, 8, 0.1)');
    shade.addColorStop(1, 'rgba(34, 16, 8, 0)');
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    // one grade across every photograph: a warm lift in the mid-tones and a touch
    // less saturation, so eight separate shots settle into a single picture
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.1;
    g.fillStyle = '#f6e3c8';
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    // pull the loudest hues back toward the rest of the set, keeping the photograph's
    // own light: the colour pass needs its alpha put back afterwards
    g.globalCompositeOperation = 'saturation';
    g.globalAlpha = 0.14;
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-over';

    graded.set(key, c);
    return c;
}

/* ---------------------------------------------------------------- geometry */

type Layer = { src: string; a: number; tint?: string };

function layerFor(item: Item): Layer | null {
    if (isFoliage(item.f)) {
        const shot = SPRAY_PHOTOS[item.f];
        return shot ? { src: shot.src, a: shot.a } : null;
    }
    const hit = bloomLayer(item.f, item.colour);
    return hit ? { src: hit.shot.src, a: hit.shot.a, tint: hit.tinted ? flowerColour(item.colour) : undefined } : null;
}

const COLOUR_HEX: Record<string, string> = Object.fromEntries(COLOURS.map((c) => [c.id, c.a]));

function flowerColour(id: string): string {
    return COLOUR_HEX[id] ?? '#c94a76';
}

/** The box a bloom head occupies on the stage, and where its stem meets it. */
function headBox(item: Item, a: number) {
    const rad = flowerById(item.f).rad;
    const long = rad * 2.2 * item.s;
    const w = a >= 1 ? long : long * a;
    const h = a >= 1 ? long / a : long;
    return { w, h, cx: item.x, cy: item.y };
}

/** The point on the head where the stem disappears into the flower. */
function bloomStemPoint(item: Item, a: number) {
    const { h } = headBox(item, a);
    return { x: item.x, y: item.y + h * 0.3 };
}

/** A spray hangs from its own cut base, which sits at 0.55 of its radius below the anchor. */
function sprayBase(item: Item) {
    const rad = foliageById(item.f).rad;
    return { x: item.x, y: item.y + rad * 0.55 * item.s };
}

/* ------------------------------------------------------------------- stems */

function stemPath(ctx: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }) {
    // a stem leaves the knot almost upright and turns as it rises, so the bundle
    // fans from one point instead of every stem leaning straight at its flower
    const midX = from.x + (to.x - from.x) * 0.42;
    const midY = from.y + (to.y - from.y) * 0.55;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(midX, midY, to.x, to.y);
}

function drawStems(ctx: CanvasRenderingContext2D, items: Item[]) {
    const n = Math.max(1, items.length);
    items.forEach((item, i) => {
        const leaf = isFoliage(item.f);
        const layer = layerFor(item);
        const tip = leaf ? sprayBase(item) : bloomStemPoint(item, layer?.a ?? 1);
        // every stem starts inside the tie, spread by only a few units
        const from = { x: STAGE.bindX + (i - (n - 1) / 2) * 1.15, y: STAGE.bindY + 5 };
        const colour = leaf ? STEM_GREEN : STEM_WOOD;

        ctx.lineCap = 'round';
        ctx.strokeStyle = colour.deep;
        ctx.lineWidth = leaf ? 2.1 : 2.9;
        stemPath(ctx, from, tip);
        ctx.stroke();

        ctx.strokeStyle = colour.lit;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = leaf ? 0.9 : 1.2;
        stemPath(ctx, { x: from.x - 0.5, y: from.y }, { x: tip.x - 0.5, y: tip.y });
        ctx.stroke();
        ctx.globalAlpha = 1;
    });
}

const STEM_WOOD = { deep: '#3b5233', lit: '#7d9463' };
const STEM_GREEN = { deep: '#334d2a', lit: '#728c55' };

/* ------------------------------------------------------------------ vessel */

const WRAP_PAPER =
    'M94,218 C98,256 120,300 143,332 L177,332 C200,300 222,256 226,218 ' +
    'C216,205 202,201 188,204 C179,198 168,205 157,201 C147,197 137,204 127,200 C117,196 105,205 94,218 Z';
const WRAP_SKIRT = 'M146,326 C145,336 146,345 148,350 C152,354 168,354 172,350 C174,345 175,336 174,326 Z';

function paperGradient(ctx: CanvasRenderingContext2D, a: string, b: string, c: string) {
    const g = ctx.createLinearGradient(94, 206, 226, 350);
    g.addColorStop(0, b);
    g.addColorStop(0.46, a);
    g.addColorStop(1, c);
    return g;
}

/**
 * The back of the wrap: the inside of the sheet, painted before the stems so the
 * bunch reads as standing in the paper rather than resting on top of it. Only the
 * sliver above the front lip is ever visible; the rest is covered by the flowers.
 */
function drawWrapBack(ctx: CanvasRenderingContext2D, id: string) {
    const v = vesselById(id);
    const paper = new Path2D(WRAP_PAPER);

    ctx.save();
    ctx.clip(paper);
    const inner = ctx.createLinearGradient(0, 194, 0, 236);
    inner.addColorStop(0, v.edge);
    inner.addColorStop(1, v.c);
    ctx.fillStyle = inner;
    ctx.fillRect(80, 186, 160, 60);

    // the shade the bunch casts down into the paper
    const shade = ctx.createLinearGradient(0, 200, 0, 244);
    shade.addColorStop(0, 'rgba(38, 18, 8, 0.5)');
    shade.addColorStop(0.55, 'rgba(38, 18, 8, 0.2)');
    shade.addColorStop(1, 'rgba(38, 18, 8, 0)');
    ctx.fillStyle = shade;
    ctx.fillRect(80, 196, 160, 50);
    ctx.restore();

    // the back rim, catching the light along its top
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = v.b;
    ctx.lineWidth = 1.4;
    ctx.stroke(new Path2D('M94,218 C105,205 117,196 127,200 C137,204 147,197 157,201 C168,205 179,198 188,204 C202,201 216,205 226,218'));
    ctx.restore();
}

function drawWrapFront(ctx: CanvasRenderingContext2D, id: string, grain: HTMLImageElement | null) {
    // the sheet in front of the stems: the whole face, so its own cut edge is the
    // lip the flowers sit behind
    const rim = new Path2D('M94,218 C105,205 117,196 127,200 C137,204 147,197 157,201 C168,205 179,198 188,204 C202,201 216,205 226,218');

    // the paper throws a shadow up onto the blooms it covers
    ctx.save();
    ctx.filter = 'blur(6px)';
    ctx.strokeStyle = 'rgba(44, 21, 9, 0.36)';
    ctx.lineWidth = 9;
    ctx.stroke(rim);
    ctx.restore();

    const v = vesselById(id);
    const paper = new Path2D(WRAP_PAPER);
    const skirt = new Path2D(WRAP_SKIRT);

    ctx.save();
    ctx.clip(paper);

    // the sheet is a real photograph of kraft paper, tinted to the chosen wrap and
    // then lit once from the upper left, so its surface is paper and not a gradient
    if (grain) {
        ctx.drawImage(grain, 84, 192, 156, 164);
        ctx.globalCompositeOperation = 'color';
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = v.b;
        ctx.fillRect(80, 188, 172, 172);
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = v.a;
        ctx.fillRect(80, 188, 172, 172);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    } else {
        ctx.fillStyle = paperGradient(ctx, v.a, v.b, v.c);
        ctx.fillRect(80, 188, 172, 172);
    }

    const lit = ctx.createLinearGradient(96, 198, 224, 342);
    lit.addColorStop(0, 'rgba(255, 249, 236, 0.26)');
    lit.addColorStop(0.48, 'rgba(255, 249, 236, 0.03)');
    lit.addColorStop(1, 'rgba(38, 18, 8, 0.26)');
    ctx.fillStyle = lit;
    ctx.fillRect(80, 188, 172, 172);

    // the cut edge of the paper across the mouth
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = v.b;
    ctx.fill(
        new Path2D(
            'M94,218 C105,205 117,196 127,200 C137,204 147,197 157,201 C168,205 179,198 188,204 C202,201 216,205 226,218 ' +
                'C221,226 208,231 194,233 C170,236 142,235 120,231 C108,229 98,224 94,218 Z'
        )
    );
    ctx.globalAlpha = 1;

    // folds gathering to the tie
    const folds: [string, number, number][] = [
        ['M112,222 C122,256 134,298 147,330', 1.4, 0.24],
        ['M208,222 C198,256 186,298 173,330', 1.4, 0.28],
        ['M136,224 C143,258 151,298 157,330', 0.9, 0.12],
        ['M184,224 C177,258 169,298 163,330', 0.9, 0.14],
    ];
    ctx.strokeStyle = v.edge;
    for (const [d, w, alpha] of folds) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = w;
        ctx.stroke(new Path2D(d));
    }
    ctx.globalAlpha = 1;

    // the lit face down the left of the paper
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = '#ffffff';
    ctx.fill(new Path2D('M94,218 C98,256 120,300 143,332 L150,332 L142,226 C126,216 104,216 94,218 Z'));
    ctx.globalAlpha = 1;

    // rolled creases across the paper, the way a sheet bends round a bunch
    ctx.strokeStyle = v.edge;
    const creases: [string, number, number][] = [
        ['M100,240 C126,247 194,247 220,240', 1.1, 0.16],
        ['M106,262 C130,269 190,269 214,262', 1.0, 0.12],
        ['M114,286 C134,292 186,292 206,286', 0.9, 0.09],
    ];
    for (const [d, lw, alpha] of creases) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lw;
        ctx.stroke(new Path2D(d));
    }
    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke(new Path2D('M102,236 C128,243 192,243 218,236'));
    ctx.globalAlpha = 1;

    // the shade the bunch casts into the paper
    const mouth = ctx.createLinearGradient(0, 208, 0, 250);
    mouth.addColorStop(0, 'rgba(40, 20, 10, 0.34)');
    mouth.addColorStop(0.45, 'rgba(40, 20, 10, 0.16)');
    mouth.addColorStop(1, 'rgba(40, 20, 10, 0)');
    ctx.save();
    ctx.clip(paper);
    ctx.fillStyle = mouth;
    ctx.fillRect(88, 204, 144, 52);
    ctx.restore();

    ctx.globalAlpha = 0.24;
    ctx.fillStyle = v.edge;
    ctx.fill(new Path2D('M98,216 C122,208 198,208 222,216 C214,232 192,241 160,241 C128,241 106,232 98,216 Z'));
    ctx.globalAlpha = 1;

    // the paper closed over the stems below the tie
    ctx.fillStyle = paperGradient(ctx, v.a, v.b, v.c);
    ctx.fill(skirt);
    if (grain) {
        ctx.save();
        ctx.clip(skirt);
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.3;
        ctx.drawImage(grain, 144, 322, 32, 36);
        ctx.restore();
    }
    ctx.strokeStyle = v.edge;
    ctx.globalAlpha = 0.26;
    ctx.lineWidth = 1.1;
    ctx.stroke(new Path2D('M149,328 C148,338 149,345 150,351'));
    ctx.globalAlpha = 0.22;
    ctx.stroke(new Path2D('M171,328 C172,338 171,345 170,351'));
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.stroke(new Path2D('M155,330 C154,340 155,347 156,352'));
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = v.edge;
    ctx.lineWidth = 1.5;
    ctx.stroke(new Path2D('M150,350 C154,353 166,353 170,350'));
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = v.edge;
    ctx.beginPath();
    ctx.ellipse(160, 351, 8, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawVase(ctx: CanvasRenderingContext2D, id: string) {
    const v = vesselById(id);
    const body = new Path2D('M112,250 C104,280 96,318 104,352 C110,380 134,392 160,392 C186,392 210,380 216,352 C224,318 216,280 208,250 Z');
    const g = ctx.createRadialGradient(139, 288, 6, 160, 330, 120);
    g.addColorStop(0, v.b);
    g.addColorStop(0.55, v.a);
    g.addColorStop(1, v.c);
    ctx.fillStyle = g;
    ctx.fill(body);

    ctx.globalAlpha = 0.92;
    ctx.fillStyle = v.b;
    ctx.beginPath();
    ctx.ellipse(160, 250, 48, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = v.c;
    ctx.beginPath();
    ctx.ellipse(160, 250, 41, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#ffffff';
    ctx.fill(new Path2D('M120,266 C114,298 112,332 120,356 C125,372 131,378 136,380 C124,356 118,310 122,266 Z'));
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.stroke(new Path2D('M206,268 C212,300 212,334 204,358'));
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = v.edge;
    ctx.beginPath();
    ctx.ellipse(160, 388, 58, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ ribbon */

function drawRibbon(ctx: CanvasRenderingContext2D, id: string) {
    const r = ribbonById(id);
    ctx.save();
    ctx.shadowColor = 'rgba(42, 18, 8, 0.26)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 4;
    const band = new Path2D('M134,326 L186,326 L182,342 L138,342 Z');
    ctx.fillStyle = r.a;
    ctx.fill(band);
    ctx.restore();

    ctx.globalAlpha = 0.55;
    ctx.fillStyle = r.b;
    ctx.fill(new Path2D('M134,326 L186,326 L184,331 L136,331 Z'));
    ctx.globalAlpha = 1;

    ctx.fillStyle = r.a;
    ctx.fill(new Path2D('M160,340 C151,354 146,364 143,374 L152,376 C155,364 158,354 165,344 Z'));
    ctx.fillStyle = r.b;
    ctx.fill(new Path2D('M160,340 C169,353 176,363 179,372 L171,375 C167,364 163,354 156,344 Z'));
    ctx.fill(new Path2D('M160,333 C144,323 132,327 131,335 C130,343 144,346 160,339 Z'));
    ctx.fill(new Path2D('M160,333 C176,323 188,327 189,335 C190,343 176,346 160,339 Z'));

    ctx.fillStyle = r.a;
    ctx.beginPath();
    ctx.ellipse(160, 335, 7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = r.b;
    ctx.beginPath();
    ctx.ellipse(158.6, 333, 2.6, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------- items */

function drawItem(ctx: CanvasRenderingContext2D, item: Item, depth: number, scale = 1) {
    const layer = layerFor(item);
    if (!layer) return;
    const img = image(layer.src);
    if (!img) return;
    const art = gradedLayer(img, layer.tint);

    // depth of field: a photograph of a bunch has the back of it slightly out of
    // focus. Putting that on the back rows is what stops every head reading as a
    // separate sharp photograph laid on the same sheet.
    // only the back row of a bunch is out of focus, and only a little. Anything on
    // the front row has to be as sharp as the photograph it came from.
    const back = Math.min(1, Math.max(0, (148 - item.y) / 56));
    const blur = back * 0.85 * scale;
    const light = 1 - 0.09 * back;
    const filters: string[] = [];
    if (blur > 0.25) filters.push(`blur(${blur.toFixed(2)}px)`);
    if (light < 0.995) filters.push(`brightness(${light.toFixed(3)})`);

    ctx.save();
    ctx.filter = filters.length ? filters.join(' ') : 'none';
    ctx.translate(item.x, item.y);
    ctx.rotate((item.r * Math.PI) / 180);

    if (isFoliage(item.f)) {
        const rad = foliageById(item.f).rad;
        const long = rad * 2.9 * item.s;
        const w = layer.a >= 1 ? long : long * layer.a;
        const h = layer.a >= 1 ? long / layer.a : long;
        ctx.globalAlpha = depth;
        ctx.shadowColor = 'rgba(42, 18, 8, 0.22)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(art, -w / 2, -h + rad * 0.55 * item.s, w, h);
    } else {
        const { w, h } = headBox(item, layer.a);
        // the contact shadow is what puts the head on the bunch rather than on top of it
        ctx.shadowColor = 'rgba(38, 15, 7, 0.42)';
        ctx.shadowBlur = 9;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(art, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------- paint */

/**
 * Paint the bouquet. Returns true when every cut-out it needed was already
 * decoded, so the caller can hold the frame back rather than show bare stems.
 */
export function paintBouquet(canvas: HTMLCanvasElement, comp: Composition, onReady?: () => void): boolean {
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return false;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // the stage is letterboxed the way the old viewBox was, so nothing shifts
    const k = Math.min(w / STAGE.w, h / STAGE.h);
    ctx.setTransform(k, 0, 0, k, (w - STAGE.w * k) / 2, (h - STAGE.h * k) / 2);
    ctx.imageSmoothingQuality = 'high';

    const items = comp.items;
    const complete = items.every((item) => {
        const src = layerFor(item)?.src;
        return !src || Boolean(image(src));
    });
    // start every load before drawing, so a missing image asks for one repaint when it lands
    for (const item of items) {
        const src = layerFor(item)?.src;
        if (src) image(src, onReady);
    }
    const firstBloom = items.findIndex((it) => !isFoliage(it.f));
    const backCount = firstBloom === -1 ? 0 : firstBloom;
    const back = items.slice(0, backCount);
    const front = items.slice(backCount).slice().sort((a, b) => a.y - b.y);

    // greenery stacked before the first bloom is rooted under the paper: it goes
    // down first, behind the stems and behind the sheet
    for (const item of back) {
        const depth = Math.min(1, Math.max(0.74, 0.99 - (item.y - 230) / 300));
        drawItem(ctx, item, depth, k);
    }

    const grain = image(paperGrainSrc, onReady);
    const wrapped = vesselById(comp.vessel).kind !== 'vase';
    if (wrapped) {
        // the sheet hangs a little lower than the bunch, so its lip crosses the
        // bottom of the lowest heads instead of their middles
        ctx.save();
        ctx.translate(160, 348);
        ctx.scale(0.78, 0.78);
        ctx.translate(-160, -348);
        drawWrapBack(ctx, comp.vessel);
        ctx.restore();
    }

    // the stems only show where the bunch is still open; below that the flowers and
    // the sheet cover them, as they do in a real bunch
    // no stem shows between the flowers: the run is only painted where a head or a
    // spray would cover it, so what reaches the paper is green from the flowers
    ctx.save();
    const covered = new Path2D();
    for (const item of items) {
        const layer = layerFor(item);
        if (isFoliage(item.f)) {
            // only the base of a spray is masked: its fronds carry their own stems
            const rad = foliageById(item.f).rad * item.s;
            covered.ellipse(item.x, item.y, rad * 0.35, rad * 0.35, 0, 0, Math.PI * 2);
        } else {
            const { w, h } = headBox(item, layer?.a ?? 1);
            // the mask stops short of the head's lower edge, where the photograph's
            // own petals have already faded out: a stem tip there reads as a green stub
            covered.ellipse(item.x, item.y - h * 0.06, w * 0.44, h * 0.38, 0, 0, Math.PI * 2);
        }
    }
    ctx.clip(covered);
    drawStems(ctx, items);
    ctx.restore();

    if (!wrapped) drawVase(ctx, comp.vessel);

    for (const item of front) {
        const depth = isFoliage(item.f) ? Math.min(1, Math.max(0.76, 0.99 - (item.y - 230) / 260)) : 1;
        drawItem(ctx, item, depth, k);
    }

    if (wrapped) {
        ctx.save();
        ctx.translate(160, 348);
        ctx.scale(0.78, 0.78);
        ctx.translate(-160, -348);
        drawWrapFront(ctx, comp.vessel, grain);
        ctx.restore();
    }

    drawRibbon(ctx, comp.ribbon);
    return complete && Boolean(image(paperGrainSrc));
}
