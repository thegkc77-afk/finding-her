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
    lit.addColorStop(0, 'rgba(255, 247, 228, 0.1)');
    lit.addColorStop(0.55, 'rgba(255, 247, 228, 0.03)');
    lit.addColorStop(1, 'rgba(255, 247, 228, 0)');
    g.fillStyle = lit;
    g.fillRect(0, 0, w, h);

    const shade = g.createRadialGradient(w * 0.86, h * 0.92, 0, w * 0.86, h * 0.92, Math.max(w, h) * 0.95);
    shade.addColorStop(0, 'rgba(34, 16, 8, 0.18)');
    shade.addColorStop(0.5, 'rgba(34, 16, 8, 0.06)');
    shade.addColorStop(1, 'rgba(34, 16, 8, 0)');
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    // one grade across every photograph: a warm lift in the mid-tones and a touch
    // less saturation, so eight separate shots settle into a single picture
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.05;
    g.fillStyle = '#f6e3c8';
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    // pull the loudest hues back toward the rest of the set, keeping the photograph's
    // own light: the colour pass needs its alpha put back afterwards
    g.globalCompositeOperation = 'saturation';
    g.globalAlpha = 0.06;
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

type Layer = { src: string; a: number; tint?: string; hx?: number; hy?: number; hw?: number };

function layerFor(item: Item): Layer | null {
    if (isFoliage(item.f)) {
        const shot = SPRAY_PHOTOS[item.f];
        return shot ? { src: shot.src, a: shot.a } : null;
    }
    const hit = bloomLayer(item.f, item.colour);
    return hit
        ? {
              src: hit.shot.src,
              a: hit.shot.a,
              hx: hit.shot.hx,
              hy: hit.shot.hy,
              hw: hit.shot.hw,
              tint: hit.tinted ? flowerColour(item.colour) : undefined,
          }
        : null;
}

const COLOUR_HEX: Record<string, string> = Object.fromEntries(COLOURS.map((c) => [c.id, c.a]));

function flowerColour(id: string): string {
    return COLOUR_HEX[id] ?? '#c94a76';
}

/** The box a bloom head occupies on the stage, and where its stem meets it. */
function headBox(item: Item, a: number) {
    const rad = flowerById(item.f).rad;
    const long = rad * 2.6 * item.s;
    const w = a >= 1 ? long : long * a;
    const h = a >= 1 ? long / a : long;
    return { w, h, cx: item.x, cy: item.y };
}

/* ------------------------------------------------------------------ vessel */

const WRAP_PAPER =
    'M94,224 C98,258 120,302 143,334 L177,334 C200,302 222,258 226,224 ' +
    'C216,196 202,188 188,194 C179,187 168,196 157,190 C147,185 137,196 127,189 C117,184 105,196 94,224 Z';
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

/** Where every stem in a held bunch comes together. */
const KNOT = { x: STAGE.bindX, y: 252 };

/** How far a head leans so the stem the artist painted points back at the knot. */
function bloomLean(item: Item) {
    const a = -Math.atan2(KNOT.x - item.x, KNOT.y - item.y);
    return Math.max(-0.36, Math.min(0.36, a));
}

/** The box a painted cut-out occupies once its head is drawn at the catalogue size. */
function paintedBox(item: Item, layer: Layer) {
    const { w } = headBox(item, layer.a);
    const H = w / (layer.hw ?? 0.55);
    const W = H * layer.a;
    return { H, W, hx: (layer.hx ?? 0.5) * H, hy: (layer.hy ?? 0.18) * H };
}

function drawItem(ctx: CanvasRenderingContext2D, item: Item, depth: number, scale = 1, trimTail = false) {
    const layer = layerFor(item);
    if (!layer) return;
    const img = image(layer.src);
    if (!img) return;
    const art = gradedLayer(img, layer.tint);

    // the back of a bunch sits a little further away: a touch less light, and the
    // smallest softening, kept off the front row entirely
    const back = Math.min(1, Math.max(0, (148 - item.y) / 56));
    const blur = back * 0.5 * scale;
    const light = 1 - 0.06 * back;
    const filters: string[] = [];
    if (blur > 0.25) filters.push(`blur(${blur.toFixed(2)}px)`);
    if (light < 0.995) filters.push(`brightness(${light.toFixed(3)})`);
    // watercolour dries paler than the flower; a little more colour and contrast
    // keeps the painted bunch as deep as the rest of the page
    if (!isFoliage(item.f)) filters.push('saturate(1.55)', 'contrast(1.2)');

    ctx.save();
    ctx.filter = filters.length ? filters.join(' ') : 'none';
    ctx.translate(item.x, item.y);

    if (isFoliage(item.f)) {
        ctx.rotate((item.r * Math.PI) / 180);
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
        const { H, W, hx, hy } = paintedBox(item, layer);
        ctx.rotate(bloomLean(item) + ((item.r * Math.PI) / 180) * 0.4);
        // the contact shadow is what puts the head on the bunch rather than on top of it
        ctx.shadowColor = 'rgba(38, 15, 7, 0.34)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 4;
        if (trimTail) {
            // a front-row head hangs over the paper, so it shows its head and a short
            // collar of leaf and nothing else: a cut-out's stem and lower leaves would
            // otherwise trail off the sheet and end in open background
            const w = headBox(item, layer.a).w;
            ctx.beginPath();
            ctx.rect(-w * 0.85, -w * 0.85, w * 1.7, w * 1.5);
            ctx.clip();
        }
        ctx.drawImage(art, -hx, -hy, W, H);
    }
    ctx.restore();
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
}

/**
 * The last stretch of stem, from where a painted cut-out ends down to the tie.
 * A cut-out only reaches so far; this carries its stem the rest of the way, in
 * the same green, so no stem stops in mid-air above the paper.
 */
function drawStemEnds(ctx: CanvasRenderingContext2D, items: Item[]) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const item of items) {
        if (isFoliage(item.f)) continue;
        const layer = layerFor(item);
        if (!layer) continue;
        const { H, W, hx, hy } = paintedBox(item, layer);
        const lean = bloomLean(item) + ((item.r * Math.PI) / 180) * 0.4;
        const lx = -hx + W / 2;
        const ly = -hy + H;
        const bx = item.x + lx * Math.cos(lean) - ly * Math.sin(lean);
        const by = item.y + lx * Math.sin(lean) + ly * Math.cos(lean);
        if (by > 218) continue;
        ctx.strokeStyle = '#4d5f3f';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + (STAGE.bindX - bx) * 0.35, by + (STAGE.bindY - by) * 0.6, STAGE.bindX, STAGE.bindY);
        ctx.stroke();
    }
    ctx.restore();
}

/* ------------------------------------------------------------------- paint */

/**
 * The open air above the paper's lip, as a closed shape: the stage top, down the
 * sides, and along the lip's own curve. `drop` pushes the lip down, which is how
 * the front row gets room to spill over the paper instead of being cut off by it.
 */
function lipSky(drop: number): Path2D {
    const p = new Path2D();
    p.moveTo(0, 0);
    p.lineTo(STAGE.w, 0);
    p.lineTo(STAGE.w, 296 + drop);
    p.quadraticCurveTo(300, 236 + drop, 226, 224 + drop);
    p.bezierCurveTo(216, 196 + drop, 202, 188 + drop, 188, 194 + drop);
    p.bezierCurveTo(179, 187 + drop, 168, 196 + drop, 157, 190 + drop);
    p.bezierCurveTo(147, 185 + drop, 137, 196 + drop, 127, 189 + drop);
    p.bezierCurveTo(117, 184 + drop, 105, 196 + drop, 94, 224 + drop);
    p.quadraticCurveTo(20, 236 + drop, 0, 296 + drop);
    p.closePath();
    return p;
}

/**
 * The bunch's own outline: the paper, plus the body of the bunch. The body is the
 * convex hull of the head centres, pushed out by half a head, so the leaves that
 * sit between heads stay and anything that trails off past the last head, into
 * open background, is cut.
 */
function bunchSilhouette(items: Item[]): Path2D {
    const shape = new Path2D();
    shape.addPath(new Path2D(WRAP_PAPER), new DOMMatrix().translate(160, 348).scale(0.78, 0.78).translate(-160, -348));

    const heads = items.filter((item) => !isFoliage(item.f));
    // every head keeps its own disc, so no petal is ever clipped at the outline
    for (const head of heads) {
        const layer = layerFor(head);
        if (!layer) continue;
        const disc = new Path2D();
        disc.arc(head.x, head.y, headBox(head, layer.a).w * 0.56, 0, Math.PI * 2);
        shape.addPath(disc);
    }
    return shape;
}

/** Air above the lip plus the paper itself, so nothing can show past the sheet. */
function roomFor(drop: number): Path2D {
    const room = lipSky(drop);
    room.addPath(new Path2D(WRAP_PAPER), new DOMMatrix().translate(160, 348).scale(0.78, 0.78).translate(-160, -348));
    return room;
}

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
    // down first, behind the stems and behind the sheet. Clipped to the open air
    // above the lip as well, so no frond tail can trail into the space beside the
    // sheet where the paper will not cover it.
    ctx.save();
    ctx.clip(roomFor(0));
    ctx.clip(bunchSilhouette(items));
    for (const item of back) {
        const depth = Math.min(1, Math.max(0.74, 0.99 - (item.y - 230) / 300));
        drawItem(ctx, item, depth, k);
    }
    ctx.restore();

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

    // nothing may hang outside the bunch: every layer is clipped to the open air
    // above the paper's lip, plus the paper itself, so a leaf can never show below
    // the ribbon or past the edge of the sheet. The lip is a curve, so the boundary
    // is a curve too.
    // the front row is drawn after the sheet, with the lip pushed down for it, so
    // those heads spill forward over the paper the way the front of a real bunch does
    const spill = front.filter((item) => !isFoliage(item.f) && item.y >= 150);
    const behind = front.filter((item) => !spill.includes(item));

    ctx.save();
    if (wrapped) ctx.clip(roomFor(0));
    ctx.clip(bunchSilhouette(items));
    drawStemEnds(ctx, items);
    if (!wrapped) drawVase(ctx, comp.vessel);
    for (const item of behind) {
        const depth = isFoliage(item.f) ? Math.min(1, Math.max(0.76, 0.99 - (item.y - 230) / 260)) : 1;
        drawItem(ctx, item, depth, k);
    }
    ctx.restore();

    if (wrapped) {
        ctx.save();
        ctx.translate(160, 348);
        ctx.scale(0.78, 0.78);
        ctx.translate(-160, -348);
        drawWrapFront(ctx, comp.vessel, grain);
        ctx.restore();
    }

    ctx.save();
    if (wrapped) ctx.clip(lipSky(40));
    ctx.clip(bunchSilhouette(items));
    for (const item of spill) drawItem(ctx, item, 1, k);
    ctx.restore();

    drawRibbon(ctx, comp.ribbon);
    return complete && Boolean(image(paperGrainSrc));
}
