import React from 'react';
import { COLOURS, colourById } from './palette';

/**
 * Flower heads and greenery, drawn once and reused at every size.
 *
 * Everything is centred on (0, 0) and sized in stage units, so a head can be
 * scaled and rotated by the renderer without knowing what it is. Light comes
 * from the upper left: fills are radial gradients (light at 32%, 28%), petal
 * edges carry a thin deep stroke, and every head sits under its own soft shadow
 * so stacked blooms read as depth rather than stickers.
 */

const petal = (len: number, wid: number, tip = 0.62): string =>
    `M0,0 C${-wid},${-len * 0.3} ${-wid * 0.88},${-len * tip} 0,${-len} C${wid * 0.88},${-len * tip} ${wid},${-len * 0.3} 0,0 Z`;

const fillOf = (colour: string) => `url(#g-${colour})`;
const deepOf = (colour: string) => `url(#g-${colour}-deep)`;

type RingOpts = { tip?: number; opacity?: number; stroke?: string; strokeW?: number; edge?: string };

const ring = (count: number, len: number, wid: number, offset: number, colour: string, opts: RingOpts = {}) =>
    Array.from({ length: count }).map((_, i) => (
        <path
            key={`${count}-${len}-${offset}-${i}`}
            d={petal(len, wid, opts.tip ?? 0.62)}
            fill={fillOf(colour)}
            opacity={opts.opacity ?? 1}
            stroke={opts.stroke ?? deepOf(colour)}
            strokeOpacity={opts.stroke ? 0.22 : 0.1}
            strokeWidth={opts.strokeW ?? 0.55}
            transform={`rotate(${(360 / count) * i + offset})`}
        />
    ));

/** A soft highlight that rounds the head off without washing out its colour. */
const Sheen = ({ r, x = -0.3, y = -0.34, o = 0.5 }: { r: number; x?: number; y?: number; o?: number }) => (
    <ellipse cx={r * x} cy={r * y} rx={r * 0.52} ry={r * 0.4} fill="url(#g-sheen)" opacity={o} transform={`rotate(-24 ${r * x} ${r * y})`} />
);

function Rose({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 26;
    return (
        <g transform={`scale(${k})`}>
            {/* guard petals behind the cup */}
            {ring(5, 27, 15, 12, colour, { tip: 0.8, opacity: 0.95 })}
            {ring(6, 24, 13, 0, colour, { tip: 0.76 })}
            {ring(6, 19.5, 11, 30, colour, { tip: 0.74, opacity: 0.98 })}
            {ring(5, 15, 8.6, 14, colour, { tip: 0.72 })}
            {ring(4, 10.5, 6.2, 42, colour, { tip: 0.7 })}
            <circle r={4.2} fill={deepOf(colour)} opacity={0.9} />
            <circle r={2} fill={fillOf(colour)} opacity={0.55} />
            <path d="M-1,2 C-6,-1 -8,-5 -5,-8" stroke={deepOf(colour)} strokeWidth={1.1} fill="none" opacity={0.5} strokeLinecap="round" />
            <Sheen r={rad} />
        </g>
    );
}

function Peony({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 27;
    return (
        <g transform={`scale(${k})`}>
            {ring(9, 27, 18, 0, colour, { tip: 0.82, opacity: 0.97 })}
            {ring(8, 21, 15, 22, colour, { tip: 0.82 })}
            {ring(7, 15.5, 11.5, 10, colour, { tip: 0.84 })}
            {ring(5, 9.5, 7.5, 40, colour, { tip: 0.86 })}
            {ring(3, 5, 4.4, 20, colour, { tip: 0.9 })}
            <Sheen r={rad} o={0.42} />
        </g>
    );
}

function Tulip({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 22;
    return (
        <g transform={`scale(${k})`}>
            <path d={petal(27, 13, 0.52)} transform="rotate(-27)" fill={fillOf(colour)} stroke={deepOf(colour)} strokeOpacity={0.16} strokeWidth={0.6} />
            <path d={petal(27, 13, 0.52)} transform="rotate(27)" fill={fillOf(colour)} stroke={deepOf(colour)} strokeOpacity={0.16} strokeWidth={0.6} />
            <path d={petal(31, 13.5, 0.46)} fill={fillOf(colour)} stroke={deepOf(colour)} strokeOpacity={0.18} strokeWidth={0.6} />
            <path d={petal(22, 6.5, 0.5)} transform="rotate(-8)" fill="#ffffff" opacity={0.22} />
            <path d={petal(18, 4.5, 0.5)} transform="rotate(11)" fill={deepOf(colour)} opacity={0.3} />
            <Sheen r={rad} o={0.34} />
        </g>
    );
}

function Ranunculus({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 22;
    const layer = (count: number, radius: number, dot: number, op: number) =>
        Array.from({ length: count }).map((_, i) => {
            const angle = (i / count) * Math.PI * 2 + radius;
            return (
                <circle
                    key={`${count}-${i}`}
                    r={dot}
                    cx={Math.cos(angle) * radius}
                    cy={Math.sin(angle) * radius}
                    fill={fillOf(colour)}
                    stroke={deepOf(colour)}
                    strokeOpacity={0.14}
                    strokeWidth={0.5}
                    opacity={op}
                />
            );
        });
    return (
        <g transform={`scale(${k})`}>
            {layer(14, 16, 7.4, 0.97)}
            {layer(11, 10.5, 6, 1)}
            {layer(7, 5.6, 4.4, 1)}
            <circle r={2.6} fill={deepOf(colour)} opacity={0.85} />
            <Sheen r={rad} o={0.4} />
        </g>
    );
}

function Sunflower({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 27;
    return (
        <g transform={`scale(${k})`}>
            {ring(16, 29, 7, 0, colour, { tip: 0.56 })}
            {ring(14, 26, 5.4, 12, colour, { tip: 0.56, opacity: 0.8 })}
            <circle r={12} fill="url(#g-seed)" />
            <circle r={12} fill="none" stroke={deepOf(colour)} strokeWidth={1.2} opacity={0.35} />
            {Array.from({ length: 14 }).map((_, i) => (
                <circle
                    key={i}
                    r={0.95}
                    cx={Math.cos((i / 14) * Math.PI * 2) * 7}
                    cy={Math.sin((i / 14) * Math.PI * 2) * 7}
                    fill="#4a3524"
                    opacity={0.55}
                />
            ))}
            <circle r={5} fill="#3a2819" opacity={0.5} />
            <Sheen r={rad} o={0.26} />
        </g>
    );
}

function Daisy({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 22;
    return (
        <g transform={`scale(${k})`}>
            {ring(14, 23, 6, 0, colour, { tip: 0.46 })}
            {ring(13, 19.5, 4.8, 13, colour, { tip: 0.46, opacity: 0.92 })}
            <circle r={7.4} fill="url(#g-daisy-eye)" />
            <circle r={4} fill="#f0c04a" opacity={0.6} />
            <Sheen r={rad} o={0.3} />
        </g>
    );
}

function Hydrangea({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 25;
    const floret = (cx: number, cy: number, s: number, key: string) => (
        <g key={key} transform={`translate(${cx} ${cy}) scale(${s})`}>
            {[0, 90, 180, 270].map((a) => (
                <path key={a} d={petal(6.4, 4.4, 0.7)} transform={`rotate(${a + 45})`} fill={fillOf(colour)} stroke={deepOf(colour)} strokeOpacity={0.12} strokeWidth={0.4} />
            ))}
            <circle r={1.1} fill={deepOf(colour)} opacity={0.5} />
        </g>
    );
    const spots = [
        [-8, -7, 1], [6, -9, 0.95], [10, 1, 0.9], [-2, 0, 1.05], [-11, 4, 0.92],
        [2, 9, 0.88], [-6, 11, 0.8], [12, 10, 0.78], [0, -16, 0.8], [-14, -10, 0.82],
    ] as const;
    return (
        <g transform={`scale(${k})`}>
            {spots.map(([x, y, s], i) => floret(x, y, s, `f${i}`))}
            <Sheen r={rad} o={0.28} />
        </g>
    );
}

function Carnation({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 21;
    const ruffle = (count: number, len: number, wid: number, offset: number, op: number) =>
        Array.from({ length: count }).map((_, i) => (
            <path
                key={`${count}-${i}`}
                d={`M0,0 C${-wid},${-len * 0.34} ${-wid * 0.9},${-len * 0.72} ${-wid * 0.42},${-len * 0.9} C${-wid * 0.2},${-len} ${wid * 0.2},${-len} ${wid * 0.42},${-len * 0.9} C${wid * 0.9},${-len * 0.72} ${wid},${-len * 0.34} 0,0 Z`}
                fill={fillOf(colour)}
                opacity={op}
                stroke={deepOf(colour)}
                strokeOpacity={0.12}
                strokeWidth={0.45}
                transform={`rotate(${(360 / count) * i + offset})`}
            />
        ));
    return (
        <g transform={`scale(${k})`}>
            {ruffle(12, 21, 8, 0, 0.96)}
            {ruffle(11, 16, 6.6, 15, 1)}
            {ruffle(8, 11, 5, 8, 1)}
            {ruffle(5, 6, 3.4, 30, 1)}
            <circle r={1.8} fill={deepOf(colour)} opacity={0.6} />
            <Sheen r={rad} o={0.3} />
        </g>
    );
}

const HEADS: Record<string, (p: { colour: string; rad: number }) => React.ReactElement> = {
    rose: Rose,
    peony: Peony,
    tulip: Tulip,
    ranunculus: Ranunculus,
    sunflower: Sunflower,
    daisy: Daisy,
    hydrangea: Hydrangea,
    carnation: Carnation,
};

export function Bloom({ type, colour, rad }: { type: string; colour: string; rad: number }) {
    const Head = HEADS[type] ?? Rose;
    return <Head colour={colourById(colour).id} rad={rad} />;
}

/* ---------- greenery ---------- */

function Leaf({ len, wid, angle, colour, x = 0, y = 0 }: { len: number; wid: number; angle: number; colour: string; x?: number; y?: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path
                d={`M0,0 C${-wid},${-len * 0.4} ${-wid * 0.5},${-len} 0,${-len} C${wid * 0.5},${-len} ${wid},${-len * 0.4} 0,0 Z`}
                fill={fillOf(colour)}
                stroke={deepOf(colour)}
                strokeOpacity={0.18}
                strokeWidth={0.5}
            />
            <path d={`M0,0 L0,${-len * 0.92}`} stroke={deepOf(colour)} strokeOpacity={0.22} strokeWidth={0.5} />
        </g>
    );
}

function Eucalyptus({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 24;
    const leaves = [0, 1, 2, 3, 4, 5];
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,14 C0,0 -1,-12 -2,-22" stroke={deepOf(colour)} strokeWidth={1.4} fill="none" opacity={0.75} />
            {leaves.map((i) => {
                const y = 10 - i * 6;
                const side = i % 2 === 0 ? 1 : -1;
                return (
                    <g key={i}>
                        <ellipse cx={side * 6.4} cy={y} rx={6} ry={4.4} fill={fillOf(colour)} stroke={deepOf(colour)} strokeOpacity={0.16} strokeWidth={0.45} transform={`rotate(${side * -18} ${side * 6.4} ${y})`} />
                        <ellipse cx={side * 6.4} cy={y - 0.8} rx={2.6} ry={1.6} fill="#ffffff" opacity={0.16} />
                    </g>
                );
            })}
            <ellipse cx={-2} cy={-23} rx={4} ry={3} fill={fillOf(colour)} stroke={deepOf(colour)} strokeOpacity={0.16} strokeWidth={0.45} />
        </g>
    );
}

function Ruscus({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 24;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,16 C0,2 0,-8 0,-18" stroke={deepOf(colour)} strokeWidth={1.3} fill="none" opacity={0.7} />
            {[0, 1, 2, 3, 4].map((i) => {
                const y = 8 - i * 6.2;
                const side = i % 2 === 0 ? 1 : -1;
                return <Leaf key={i} len={11} wid={3.6} angle={side * 34} colour={colour} x={0} y={y} />;
            })}
            <Leaf len={12} wid={3.4} angle={0} colour={colour} x={0} y={-16} />
        </g>
    );
}

function Fern({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 26;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,18 C1,4 0,-10 -2,-22" stroke={deepOf(colour)} strokeWidth={1.2} fill="none" opacity={0.7} />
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

function Palm({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 26;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,16 C0,2 0,-6 0,-12" stroke={deepOf(colour)} strokeWidth={1.3} fill="none" opacity={0.7} />
            {[-52, -30, -10, 10, 30, 52].map((a) => (
                <path
                    key={a}
                    d="M0,-8 C6,-14 10,-22 12,-30 C6,-26 2,-18 0,-8 Z"
                    fill={fillOf(colour)}
                    stroke={deepOf(colour)}
                    strokeOpacity={0.16}
                    strokeWidth={0.45}
                    transform={`rotate(${a})`}
                />
            ))}
        </g>
    );
}

function Gypsophila({ colour, rad }: { colour: string; rad: number }) {
    const k = rad / 20;
    const dots = [
        [0, -18], [-8, -12], [8, -12], [-12, -2], [12, -2], [-5, -4], [5, -4],
        [0, 2], [-9, 6], [9, 6], [2, -10], [-3, -14], [6, -18], [-14, 4], [14, 4],
    ] as const;
    return (
        <g transform={`scale(${k})`}>
            <path d="M0,16 C0,6 0,-2 0,-8" stroke={deepOf(colour)} strokeWidth={1} fill="none" opacity={0.5} />
            {dots.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={2.6} fill="#fffdf7" stroke="#d8cfbc" strokeWidth={0.35} />
            ))}
        </g>
    );
}

const SPRAYS: Record<string, (p: { colour: string; rad: number }) => React.ReactElement> = {
    eucalyptus: Eucalyptus,
    ruscus: Ruscus,
    fern: Fern,
    palm: Palm,
    gypsophila: Gypsophila,
};

export function Spray({ type, colour, rad }: { type: string; colour: string; rad: number }) {
    const S = SPRAYS[type] ?? Eucalyptus;
    return <S colour={colourById(colour).id} rad={rad} />;
}

/** The gradients every head and leaf points at. Rendered once per bouquet. */
export function PaletteDefs({ withSheen = true }: { withSheen?: boolean }) {
    return (
        <defs>
            {COLOURS.map((c) => (
                <radialGradient key={c.id} id={`g-${c.id}`} cx="32%" cy="28%" r="78%">
                    <stop offset="0%" stopColor={c.b} />
                    <stop offset="52%" stopColor={c.a} />
                    <stop offset="100%" stopColor={c.c} />
                </radialGradient>
            ))}
            {COLOURS.map((c) => (
                <linearGradient key={`d-${c.id}`} id={`g-${c.id}-deep`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c.a} />
                    <stop offset="100%" stopColor={c.c} />
                </linearGradient>
            ))}
            {withSheen ? (
                <radialGradient id="g-sheen" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
            ) : null}
            <radialGradient id="g-seed" cx="34%" cy="30%" r="76%">
                <stop offset="0%" stopColor="#7a5a35" />
                <stop offset="60%" stopColor="#4d3520" />
                <stop offset="100%" stopColor="#2e1e10" />
            </radialGradient>
            <radialGradient id="g-daisy-eye" cx="38%" cy="34%" r="70%">
                <stop offset="0%" stopColor="#f7d25e" />
                <stop offset="70%" stopColor="#e0a72c" />
                <stop offset="100%" stopColor="#b97d16" />
            </radialGradient>
        </defs>
    );
}
