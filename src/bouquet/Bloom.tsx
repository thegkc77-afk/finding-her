import React from 'react';
import { COLOURS, colourById } from './palette';
import { bloomLayer, SPRAY_PHOTOS } from './photos';

/**
 * Flower heads and greenery.
 *
 * How the shading works: every petal is painted in the flat base colour with a
 * thin deep stroke so the petals read as separate pieces. The head is then
 * shaded as one object, the way a photograph of a flower behaves: a deep tint
 * multiplied over the outer edge, a warm highlight screened over the upper left,
 * and a small shadow under the crown. That keeps a head from looking like a bag
 * of identical bubbles, which is what a gradient per petal gives you.
 */

const petalPath = (len: number, wid: number, tip = 0.62): string =>
    `M0,0 C${-wid},${-len * 0.3} ${-wid * 0.9},${-len * tip} 0,${-len} C${wid * 0.9},${-len * tip} ${wid},${-len * 0.3} 0,0 Z`;

/** a rose petal: broad, with a small notch at the top */
const rosePetal = (len: number, wid: number): string =>
    `M0,0 C${-wid},${-len * 0.26} ${-wid * 0.96},${-len * 0.74} ${-wid * 0.34},${-len * 0.95} Q0,${-len * 1.06} ${wid * 0.34},${-len * 0.95} C${wid * 0.96},${-len * 0.74} ${wid},${-len * 0.26} 0,0 Z`;

type Head = { colour: string; rad: number };

// petals are filled with a light that is anchored to the whole head, not to each
// petal: one light direction across the flower is what makes it read as one object
const base = (c: string) => `url(#glight-${colourById(c).id})`;
const flat = (c: string) => colourById(c).a;
const deep = (c: string) => colourById(c).c;
const light = (c: string) => colourById(c).b;

/** one ring of petals, flat colour, deep hairline between neighbours */
function ring(
    count: number,
    len: number,
    wid: number,
    offset: number,
    colour: string,
    opts: { path?: string; opacity?: number; stroke?: number; vary?: number } = {},
) {
    // each petal is drawn at a slightly different length, so a ring never reads
    // as a perfect circle with a cog around it
    const vary = opts.vary ?? 0.09;
    return Array.from({ length: count }).map((_, i) => {
        const wobble = 1 + Math.sin((i * 2.399 + count) * 1.7) * vary;
        const l = len * wobble;
        const w = wid * (1 + Math.cos((i * 1.618 + len) * 1.3) * vary * 0.6);
        const d = opts.path ? opts.path : petalPath(l, w);
        const turn = (360 / count) * i + offset + Math.sin(i * 1.7) * 3;
        return (
            <g key={`${count}-${len}-${i}`} transform={`rotate(${turn})`} opacity={opts.opacity ?? 1}>
                <path d={d} fill={base(colour)} stroke={deep(colour)} strokeOpacity={opts.stroke ?? 0.34} strokeWidth={0.7} />
                <ellipse cx={0} cy={-l * 0.88} rx={w * 0.26} ry={l * 0.055} fill={light(colour)} opacity={0.18} />
            </g>
        );
    });
}

/** the light and shade that turn a ring of petals into one flower */
function Shade({ colour, rad, inner = 0.5, outer = 0.4 }: { colour: string; rad: number; inner?: number; outer?: number }) {
    // kept well inside the petals: a flower is lighter at the rim and deeper at the
    // centre, and a disc that reaches the edge reads as a grey circle behind it
    return (
        <g style={{ mixBlendMode: 'multiply' }}>
            <circle r={rad * 0.6} fill={`url(#gshade-${colour})`} opacity={(inner + outer * 0.4) * 0.7} />
            <circle r={rad * 0.28} fill={`url(#gshade-${colour})`} opacity={inner * 0.55} />
        </g>
    );
}

function Gloss({ colour, rad }: { colour: string; rad: number }) {
    return (
        <g style={{ mixBlendMode: 'screen' }}>
            <ellipse cx={-rad * 0.26} cy={-rad * 0.32} rx={rad * 0.42} ry={rad * 0.32} fill={`url(#gloss-${colour})`} opacity={0.16} transform={`rotate(-22 ${-rad * 0.24} ${-rad * 0.3})`} />
        </g>
    );
}

function Rose({ colour, rad }: Head) {
    const k = rad / 26;
    const layers: [number, number, number, number][] = [
        // count, length, width, offset
        [5, 26, 12.5, 4],
        [6, 23, 10.5, 40],
        [5, 18, 8.4, 18],
        [4, 13, 6.2, 58],
        [3, 8.5, 4.4, 26],
    ];
    return (
        <g transform={`scale(${k})`}>
            {layers.map(([n, len, wid, off], i) => (
                <g key={i}>{ring(n, len, wid, off, colour, { path: rosePetal(len, wid), stroke: 0.3 })}</g>
            ))}
            {/* the eye of the rose: a small tight curl, just enough to read as a rose */}
            <path d="M0,-3.4 C-3,-3.2 -4.2,-5.4 -1.8,-6.6 C1,-7.6 3.4,-5.2 2.8,-2.8 C2.2,-0.4 -1.4,0.2 -2.4,1.4" stroke={deep(colour)} strokeWidth={0.9} fill="none" opacity={0.4} strokeLinecap="round" />
            <circle r={1.6} fill={deep(colour)} opacity={0.35} />
            {/* curled outer edges catching light */}
            <path d="M-11.5,-13 C-9,-18 -4,-20.5 0,-20.5" stroke={light(colour)} strokeWidth={1.2} fill="none" opacity={0.5} strokeLinecap="round" />
            <path d="M12,-9 C14.5,-14 11,-19 6,-21" stroke={light(colour)} strokeWidth={1} fill="none" opacity={0.35} strokeLinecap="round" />
            <Shade colour={colour} rad={rad} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

function Peony({ colour, rad }: Head) {
    const k = rad / 27;
    const layers: [number, number, number, number][] = [
        [9, 25, 17, 0],
        [8, 20, 14, 20],
        [7, 15, 11, 44],
        [6, 10.5, 8, 12],
        [4, 6.5, 5, 36],
    ];
    return (
        <g transform={`scale(${k})`}>
            {layers.map(([n, len, wid, off], i) => (
                <g key={i}>{ring(n, len, wid, off, colour, { path: rosePetal(len, wid), stroke: 0.24 })}</g>
            ))}
            <path d="M-8,-6 C-6,-12 -1,-14 3,-12" stroke={light(colour)} strokeWidth={1.1} fill="none" opacity={0.4} strokeLinecap="round" />
            <Shade colour={colour} rad={rad} inner={0.4} outer={0.44} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

function Tulip({ colour, rad }: Head) {
    const k = rad / 22;
    return (
        <g transform={`scale(${k})`}>
            <path d={petalPath(27, 12.5, 0.54)} transform="rotate(-26)" fill={base(colour)} stroke={deep(colour)} strokeOpacity={0.24} strokeWidth={0.6} />
            <path d={petalPath(27, 12.5, 0.54)} transform="rotate(26)" fill={base(colour)} stroke={deep(colour)} strokeOpacity={0.24} strokeWidth={0.6} />
            <path d={petalPath(31, 13, 0.48)} fill={base(colour)} stroke={deep(colour)} strokeOpacity={0.26} strokeWidth={0.6} />
            <path d={petalPath(24, 6, 0.52)} transform="rotate(-7)" fill={light(colour)} opacity={0.22} />
            <Shade colour={colour} rad={rad} inner={0.3} outer={0.52} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

function Ranunculus({ colour, rad }: Head) {
    const k = rad / 22;
    const layer = (count: number, radius: number, dot: number) =>
        Array.from({ length: count }).map((_, i) => {
            const angle = (i / count) * Math.PI * 2 + radius;
            return (
                <circle
                    key={`${count}-${i}`}
                    r={dot}
                    cx={Math.cos(angle) * radius}
                    cy={Math.sin(angle) * radius}
                    fill={base(colour)}
                    stroke={deep(colour)}
                    strokeOpacity={0.22}
                    strokeWidth={0.5}
                />
            );
        });
    return (
        <g transform={`scale(${k})`}>
            {layer(13, 15.5, 7)}
            {layer(10, 10, 5.6)}
            {layer(6, 5.2, 4)}
            <circle r={1.8} fill={deep(colour)} opacity={0.35} />
            <Shade colour={colour} rad={rad} inner={0.44} outer={0.5} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

function Sunflower({ colour, rad }: Head) {
    const k = rad / 27;
    return (
        <g transform={`scale(${k})`}>
            {ring(17, 29, 6.4, 0, colour, { path: petalPath(29, 6.4, 0.5), stroke: 0.18 })}
            {ring(14, 25, 5, 12, colour, { path: petalPath(25, 5, 0.5), opacity: 0.95, stroke: 0.14 })}
            <circle r={12} fill="url(#g-seed)" />
            <circle r={12} fill="none" stroke={deep(colour)} strokeWidth={1.1} opacity={0.4} />
            {Array.from({ length: 18 }).map((_, i) => (
                <circle key={i} r={0.85} cx={Math.cos((i / 18) * Math.PI * 2) * 7.4} cy={Math.sin((i / 18) * Math.PI * 2) * 7.4} fill="#5a3f26" opacity={0.5} />
            ))}
            <circle r={4.6} fill="#33220f" opacity={0.45} />
            <Shade colour={colour} rad={rad} inner={0.2} outer={0.42} />
        </g>
    );
}

function Daisy({ colour, rad }: Head) {
    const k = rad / 22;
    return (
        <g transform={`scale(${k})`}>
            {ring(15, 23, 5.4, 0, colour, { path: petalPath(23, 5.4, 0.4), stroke: 0.2 })}
            {ring(13, 19, 4.4, 12, colour, { path: petalPath(19, 4.4, 0.4), opacity: 0.9, stroke: 0.14 })}
            <circle r={7} fill="url(#g-daisy-eye)" />
            <circle r={3.6} fill="#f2c451" opacity={0.55} />
            <Shade colour={colour} rad={rad} inner={0.12} outer={0.3} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

function Hydrangea({ colour, rad }: Head) {
    const k = rad / 25;
    const floret = (cx: number, cy: number, s: number, key: string, turn: number) => (
        <g key={key} transform={`translate(${cx} ${cy}) scale(${s})`}>
            {[0, 90, 180, 270].map((a) => (
                <path
                    key={a}
                    d={petalPath(5.4, 5.2, 0.72)}
                    transform={`rotate(${a + 45 + turn})`}
                    fill={base(colour)}
                    stroke={deep(colour)}
                    strokeOpacity={0.24}
                    strokeWidth={0.4}
                />
            ))}
            <circle r={1.1} fill={light(colour)} opacity={0.5} />
        </g>
    );
    const spots: [number, number, number][] = [
        [-8, -8, 1], [5, -10, 0.95], [11, 0, 0.9], [-1, -1, 1.05], [-12, 3, 0.92],
        [2, 8, 0.88], [-7, 11, 0.82], [13, 9, 0.8], [0, -17, 0.78], [-15, -11, 0.8],
        [16, -6, 0.72], [-16, 11, 0.7], [9, 16, 0.68], [-4, 17, 0.66], [7, -17, 0.62],
        [-9, -18, 0.6], [18, 3, 0.6], [-18, -3, 0.58],
    ];
    return (
        <g transform={`scale(${k})`}>
            {spots.map(([x, y, s], i) => floret(x, y, s, `f${i}`, (i * 17) % 40))}
            <Shade colour={colour} rad={rad} inner={0.3} outer={0.46} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

function Carnation({ colour, rad }: Head) {
    const k = rad / 21;
    const ruffle = (count: number, len: number, wid: number, offset: number) =>
        Array.from({ length: count }).map((_, i) => (
            <path
                key={`${count}-${i}`}
                d={`M0,0 C${-wid},${-len * 0.3} ${-wid * 0.92},${-len * 0.66} ${-wid * 0.46},${-len * 0.86} C${-wid * 0.24},${-len * 0.99} ${wid * 0.24},${-len * 0.99} ${wid * 0.46},${-len * 0.86} C${wid * 0.92},${-len * 0.66} ${wid},${-len * 0.3} 0,0 Z`}
                fill={base(colour)}
                stroke={deep(colour)}
                strokeOpacity={0.22}
                strokeWidth={0.45}
                transform={`rotate(${(360 / count) * i + offset})`}
            />
        ));
    return (
        <g transform={`scale(${k})`}>
            {ruffle(13, 21, 7.5, 0)}
            {ruffle(11, 16, 6, 15)}
            {ruffle(8, 11, 4.6, 8)}
            {ruffle(5, 6, 3.2, 30)}
            <Shade colour={colour} rad={rad} inner={0.42} outer={0.46} />
            <Gloss colour={colour} rad={rad} />
        </g>
    );
}

const HEADS: Record<string, (p: Head) => React.ReactElement> = {
    rose: Rose,
    peony: Peony,
    tulip: Tulip,
    ranunculus: Ranunculus,
    sunflower: Sunflower,
    daisy: Daisy,
    hydrangea: Hydrangea,
    carnation: Carnation,
};

/** A bloom, drawn from a real photograph cut out of its background. */
export function Bloom({ type, colour, rad }: { type: string; colour: string; rad: number }) {
    const layer = bloomLayer(type, colour);
    if (!layer) {
        const Head = HEADS[type] ?? Rose;
        return <Head colour={colourById(colour).id} rad={rad} />;
    }
    // the longest side of the head is 2.05 x rad, so every type reads at one size
    const long = rad * 2.05;
    const w = layer.shot.a >= 1 ? long : long * layer.shot.a;
    const h = layer.shot.a >= 1 ? long / layer.shot.a : long;
    return (
        <image
            href={layer.shot.src}
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h}
            preserveAspectRatio="xMidYMid meet"
            filter={layer.tinted ? `url(#tint-${colourById(colour).id})` : undefined}
        />
    );
}

/* ---------- greenery ---------- */

const gBase = (c: string) => `url(#glight-${colourById(c).id})`;
const gDeep = (c: string) => colourById(c).c;

function Leaf({ len, wid, angle, colour, x = 0, y = 0 }: { len: number; wid: number; angle: number; colour: string; x?: number; y?: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path
                d={`M0,0 C${-wid},${-len * 0.4} ${-wid * 0.5},${-len} 0,${-len} C${wid * 0.5},${-len} ${wid},${-len * 0.4} 0,0 Z`}
                fill={gBase(colour)}
                stroke={gDeep(colour)}
                strokeOpacity={0.24}
                strokeWidth={0.5}
            />
            <path d={`M0,-1 L0,${-len * 0.92}`} stroke={gDeep(colour)} strokeOpacity={0.26} strokeWidth={0.5} />
        </g>
    );
}

function Eucalyptus({ colour, rad }: Head) {
    const k = rad / 24;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,14 C0,0 -1,-12 -2,-22" stroke={gDeep(colour)} strokeWidth={1.3} fill="none" opacity={0.8} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
                const y = 10 - i * 6;
                const side = i % 2 === 0 ? 1 : -1;
                return (
                    <g key={i}>
                        <ellipse cx={side * 6.4} cy={y} rx={6} ry={4.4} fill={gBase(colour)} stroke={gDeep(colour)} strokeOpacity={0.2} strokeWidth={0.45} transform={`rotate(${side * -18} ${side * 6.4} ${y})`} />
                        <ellipse cx={side * 6.4} cy={y - 0.9} rx={2.4} ry={1.4} fill="#ffffff" opacity={0.18} />
                    </g>
                );
            })}
            <ellipse cx={-2} cy={-23} rx={4} ry={3} fill={gBase(colour)} stroke={gDeep(colour)} strokeOpacity={0.2} strokeWidth={0.45} />
        </g>
    );
}

function Ruscus({ colour, rad }: Head) {
    const k = rad / 24;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,16 C0,2 0,-8 0,-18" stroke={gDeep(colour)} strokeWidth={1.2} fill="none" opacity={0.75} />
            {[0, 1, 2, 3, 4].map((i) => {
                const y = 8 - i * 6.2;
                const side = i % 2 === 0 ? 1 : -1;
                return <Leaf key={i} len={11} wid={3.6} angle={side * 34} colour={colour} x={0} y={y} />;
            })}
            <Leaf len={12} wid={3.4} angle={0} colour={colour} x={0} y={-16} />
        </g>
    );
}

function Fern({ colour, rad }: Head) {
    const k = rad / 26;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,18 C1,4 0,-10 -2,-22" stroke={gDeep(colour)} strokeWidth={1.1} fill="none" opacity={0.75} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const y = 10 - i * 4.6;
                const len = 10 - i * 1.1;
                return (
                    <g key={i}>
                        <Leaf len={len} wid={2.4} angle={58} colour={colour} x={0} y={y} />
                        <Leaf len={len} wid={2.4} angle={-58} colour={colour} x={0} y={y} />
                    </g>
                );
            })}
        </g>
    );
}

function Palm({ colour, rad }: Head) {
    const k = rad / 26;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,16 C0,2 0,-6 0,-12" stroke={gDeep(colour)} strokeWidth={1.2} fill="none" opacity={0.75} />
            {[-54, -32, -11, 11, 32, 54].map((a) => (
                <path
                    key={a}
                    d="M0,-8 C6,-14 10,-22 12,-30 C6,-26 2,-18 0,-8 Z"
                    fill={gBase(colour)}
                    stroke={gDeep(colour)}
                    strokeOpacity={0.2}
                    strokeWidth={0.45}
                    transform={`rotate(${a})`}
                />
            ))}
        </g>
    );
}

function Gypsophila({ colour, rad }: Head) {
    const k = rad / 20;
    const dots: [number, number][] = [
        [0, -18], [-8, -12], [8, -12], [-12, -2], [12, -2], [-5, -4], [5, -4],
        [0, 2], [-9, 6], [9, 6], [2, -10], [-3, -14], [6, -18], [-14, 4], [14, 4],
    ];
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,16 C0,6 0,-2 0,-8" stroke={gDeep(colour)} strokeWidth={1} fill="none" opacity={0.55} />
            {dots.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={2.5} fill="#fffdf7" stroke="#d9cfba" strokeWidth={0.35} />
            ))}
        </g>
    );
}

const SPRAYS: Record<string, (p: Head) => React.ReactElement> = {
    eucalyptus: Eucalyptus,
    ruscus: Ruscus,
    fern: Fern,
    palm: Palm,
    gypsophila: Gypsophila,
};

/** A spray of greenery: a real sprig where we have one, drawn otherwise. */
export function Spray({ type, colour, rad }: { type: string; colour: string; rad: number }) {
    const photo = SPRAY_PHOTOS[type];
    if (!photo) {
        const S = SPRAYS[type] ?? Eucalyptus;
        return <S colour={colourById(colour).id} rad={rad} />;
    }
    // the sprig hangs from its own base, so the origin sits at the bottom centre
    const long = rad * 2.9;
    const w = photo.a >= 1 ? long : long * photo.a;
    const h = photo.a >= 1 ? long / photo.a : long;
    return (
        <image
            href={photo.src}
            x={-w / 2}
            y={-h + rad * 0.55}
            width={w}
            height={h}
            preserveAspectRatio="xMidYMid meet"
        />
    );
}

/** The gradients every head points at. Rendered once per bouquet. */
export function PaletteDefs() {
    return (
        <defs>
            {COLOURS.map((c) => (
                <radialGradient key={c.id} id={`gshade-${c.id}`} cx="36%" cy="28%" r="74%">
                    <stop offset="0%" stopColor={c.c} stopOpacity="0" />
                    <stop offset="62%" stopColor={c.c} stopOpacity="0.16" />
                    <stop offset="100%" stopColor={c.c} stopOpacity="0.85" />
                </radialGradient>
            ))}
            {COLOURS.map((c) => (
                <radialGradient key={`gl-${c.id}`} id={`gloss-${c.id}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#fffdf6" stopOpacity="0" />
                </radialGradient>
            ))}
            {COLOURS.map((c) => (
                <linearGradient
                    key={`glight-${c.id}`}
                    id={`glight-${c.id}`}
                    gradientUnits="userSpaceOnUse"
                    x1={-24}
                    y1={-26}
                    x2={22}
                    y2={26}
                >
                    <stop offset="0%" stopColor={c.b} />
                    <stop offset="38%" stopColor={c.a} />
                    <stop offset="82%" stopColor={c.a} />
                    <stop offset="100%" stopColor={c.c} />
                </linearGradient>
            ))}
            {/* tint for the colours we have no photograph of: the photo's own light and
                shadow is kept, then pushed through a curve so the colour stays rich */}
            {COLOURS.map((c) => {
                const hex = c.a.replace('#', '');
                const r = parseInt(hex.slice(0, 2), 16) / 255;
                const g = parseInt(hex.slice(2, 4), 16) / 255;
                const b = parseInt(hex.slice(4, 6), 16) / 255;
                const row = (ch: number) => `${ch.toFixed(4)} 0 0 0 0`;
                return (
                    <filter key={`t${c.id}`} id={`tint-${c.id}`} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
                        <feColorMatrix type="saturate" values="0" />
                        <feComponentTransfer>
                            <feFuncR type="gamma" exponent="0.62" amplitude="1" offset="0.06" />
                            <feFuncG type="gamma" exponent="0.62" amplitude="1" offset="0.06" />
                            <feFuncB type="gamma" exponent="0.62" amplitude="1" offset="0.06" />
                        </feComponentTransfer>
                        <feColorMatrix type="matrix" values={`${row(r)} ${row(g)} ${row(b)} 0 0 0 1 0`} />
                    </filter>
                );
            })}
            <radialGradient id="g-seed" cx="34%" cy="30%" r="76%">
                <stop offset="0%" stopColor="#7a5a35" />
                <stop offset="60%" stopColor="#4d3520" />
                <stop offset="100%" stopColor="#2b1c0e" />
            </radialGradient>
            <radialGradient id="g-daisy-eye" cx="38%" cy="34%" r="70%">
                <stop offset="0%" stopColor="#f7d25e" />
                <stop offset="70%" stopColor="#e0a72c" />
                <stop offset="100%" stopColor="#b97d16" />
            </radialGradient>
        </defs>
    );
}
