import React from 'react';
import {
    STAGE,
    type Composition,
    type Item,
    colourById,
    flowerById,
    foliageById,
    isFoliage,
    ribbonById,
    vesselById,
} from './palette';
import { Bloom, PaletteDefs, Spray } from './Bloom';
import paperGrain from '../photos/paper-kraft.webp';

type Props = {
    comp: Composition;
    className?: string;
    /** show the tap dots for blooms that carry a line */
    showDots?: boolean;
    selected?: number | null;
    onSelect?: (index: number) => void;
    /** true on the recipient side: dots only on blooms with lines */
    linesOnly?: boolean;
    /** drag a stem to a new spot on the stage */
    interactive?: boolean;
    onMove?: (index: number, x: number, y: number) => void;
};

const shadow = (id: string, dy = 5, blur = 5, opacity = 0.15) => (
    <filter id={id} x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy={dy} stdDeviation={blur} floodColor="#2a1208" floodOpacity={opacity} />
    </filter>
);

function Wrap({ id }: { id: string }) {
    const v = vesselById(id);
    // the paper hugs the stems: a narrow funnel from the tie up to a mouth only a
    // little wider than the bunch, so the flowers, not the paper, are the mass
    const paper = 'M94,218 C98,256 120,300 143,332 L177,332 C200,300 222,256 226,218 C196,206 124,206 94,218 Z';
    // the paper gathers on below the tie and closes over the stems, so no green
    // spike shows under the ribbon; the ends are hidden inside the wrap
    const skirt = 'M146,326 C145,336 146,345 148,350 C152,354 168,354 172,350 C174,345 175,336 174,326 Z';
    return (
        <g className="bq-vessel">
            <defs>
                <clipPath id="wrap-clip">
                    <path d={paper} />
                </clipPath>
                <clipPath id="wrap-skirt-clip">
                    <path d={skirt} />
                </clipPath>
            </defs>
            <path d={paper} fill={`url(#wrap-${v.id})`} />
            {/* paper grain, so the sheet is not a flat fill */}
            <image
                href={paperGrain}
                x={90}
                y={208}
                width={140}
                height={130}
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#wrap-clip)"
                opacity={0.3}
                style={{ mixBlendMode: 'multiply' }}
            />
            {/* the cut edge of the paper across the mouth */}
            <path d="M94,218 C124,205 196,205 226,218 C221,224 208,228 194,229 C170,231 142,230 120,227 C108,226 98,223 94,218 Z" fill={v.b} opacity={0.75} />
            {/* folds gathering to the tie */}
            <path d="M112,222 C122,256 134,298 147,330" stroke={v.edge} strokeWidth={1.4} opacity={0.24} fill="none" />
            <path d="M208,222 C198,256 186,298 173,330" stroke={v.edge} strokeWidth={1.4} opacity={0.28} fill="none" />
            <path d="M136,224 C143,258 151,298 157,330" stroke={v.edge} strokeWidth={0.9} opacity={0.12} fill="none" />
            <path d="M184,224 C177,258 169,298 163,330" stroke={v.edge} strokeWidth={0.9} opacity={0.14} fill="none" />
            {/* the lit face down the left of the paper */}
            <path d="M94,218 C98,256 120,300 143,332 L150,332 L142,226 C126,216 104,216 94,218 Z" fill="#ffffff" opacity={0.14} />
            {/* the shade the bunch casts into the paper */}
            <path d="M98,216 C122,208 198,208 222,216 C214,232 192,241 160,241 C128,241 106,232 98,216 Z" fill={v.edge} opacity={0.24} />
            {/* the paper closed over the stems below the tie */}
            <path d={skirt} fill={`url(#wrap-${v.id})`} />
            <image
                href={paperGrain}
                x={144}
                y={322}
                width={32}
                height={36}
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#wrap-skirt-clip)"
                opacity={0.3}
                style={{ mixBlendMode: 'multiply' }}
            />
            <path d="M149,328 C148,338 149,345 150,351" stroke={v.edge} strokeWidth={1.1} opacity={0.26} fill="none" />
            <path d="M171,328 C172,338 171,345 170,351" stroke={v.edge} strokeWidth={1.1} opacity={0.22} fill="none" />
            <path d="M155,330 C154,340 155,347 156,352" stroke="#ffffff" strokeWidth={2.4} opacity={0.14} fill="none" />
            {/* the fold where the paper turns under */}
            <path d="M150,350 C154,353 166,353 170,350" stroke={v.edge} strokeWidth={1.5} opacity={0.5} fill="none" />
            <ellipse cx={160} cy={351} rx={8} ry={1.8} fill={v.edge} opacity={0.28} />
        </g>
    );
}

function Vase({ id }: { id: string }) {
    const v = vesselById(id);
    return (
        <g className="bq-vessel">
            <path
                d="M112,250 C104,280 96,318 104,352 C110,380 134,392 160,392 C186,392 210,380 216,352 C224,318 216,280 208,250 Z"
                fill={`url(#vase-${v.id})`}
            />
            <ellipse cx={160} cy={250} rx={48} ry={10} fill={v.b} opacity={0.92} />
            <ellipse cx={160} cy={250} rx={41} ry={7} fill={v.c} opacity={0.6} />
            <path d="M120,266 C114,298 112,332 120,356 C125,372 131,378 136,380 C124,356 118,310 122,266 Z" fill="#ffffff" opacity={0.32} />
            <path d="M206,268 C212,300 212,334 204,358" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={4.5} fill="none" strokeLinecap="round" />
            <ellipse cx={160} cy={388} rx={58} ry={8} fill={v.edge} opacity={0.22} />
        </g>
    );
}

function Ribbon({ id }: { id: string }) {
    const r = ribbonById(id);
    return (
        <g className="bq-ribbon" filter="url(#bow-shadow)">
            <path d="M134,326 L186,326 L182,342 L138,342 Z" fill={r.a} />
            <path d="M134,326 L186,326 L184,331 L136,331 Z" fill={r.b} opacity={0.55} />
            <path d="M160,340 C151,354 146,364 143,374 L152,376 C155,364 158,354 165,344 Z" fill={r.a} />
            <path d="M160,340 C169,353 176,363 179,372 L171,375 C167,364 163,354 156,344 Z" fill={r.b} />
            <path d="M160,333 C144,323 132,327 131,335 C130,343 144,346 160,339 Z" fill={r.b} />
            <path d="M160,333 C176,323 188,327 189,335 C190,343 176,346 160,339 Z" fill={r.b} />
            <ellipse cx={160} cy={335} rx={7} ry={6} fill={r.a} />
            <ellipse cx={158.6} cy={333} rx={2.6} ry={2.1} fill={r.b} opacity={0.6} />
        </g>
    );
}

function Stem({ item, index }: { item: Item; index: number }) {
    const leaf = isFoliage(item.f);
    const spread = (item.x - STAGE.bindX) * 0.5;
    const midX = STAGE.bindX + spread * 0.55;
    const midY = (STAGE.bindY + item.y) / 2;
    return (
        <g key={`s${index}`}>
            <path
                d={`M${STAGE.bindX},${STAGE.bindY + 6} Q${midX},${midY} ${item.x},${item.y}`}
                stroke={leaf ? '#4a6b38' : 'url(#stem-grad)'}
                strokeWidth={leaf ? 1.7 : 2.4}
                fill="none"
                strokeLinecap="round"
                opacity={leaf ? 0.8 : 0.92}
            />
            {/* a leaf stem catches the light on its upper side */}
            {leaf ? (
                <path
                    d={`M${STAGE.bindX},${STAGE.bindY + 6} Q${midX},${midY} ${item.x},${item.y}`}
                    stroke="#86a465"
                    strokeWidth={0.7}
                    fill="none"
                    strokeLinecap="round"
                    opacity={0.35}
                />
            ) : null}
        </g>
    );
}

export function Bouquet({
    comp,
    className,
    showDots = false,
    selected = null,
    onSelect,
    linesOnly = false,
    interactive = false,
    onMove,
}: Props) {
    const svgRef = React.useRef<SVGSVGElement | null>(null);
    const drag = React.useRef<{ index: number; dx: number; dy: number } | null>(null);

    const toStage = (clientX: number, clientY: number) => {
        const svg = svgRef.current;
        if (!svg) return { x: STAGE.bindX, y: 160 };
        const rect = svg.getBoundingClientRect();
        const scale = Math.min(rect.width / STAGE.w, rect.height / STAGE.h);
        const offsetX = (rect.width - STAGE.w * scale) / 2;
        const offsetY = (rect.height - STAGE.h * scale) / 2;
        return { x: (clientX - rect.left - offsetX) / scale, y: (clientY - rect.top - offsetY) / scale };
    };

    const startDrag = (index: number) => (event: React.PointerEvent) => {
        onSelect?.(index);
        if (!interactive || !onMove) return;
        event.preventDefault();
        const point = toStage(event.clientX, event.clientY);
        const item = comp.items[index];
        drag.current = { index, dx: item.x - point.x, dy: item.y - point.y };
        (event.target as Element).setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
        const current = drag.current;
        if (!current || !onMove) return;
        const point = toStage(event.clientX, event.clientY);
        onMove(current.index, Math.round(Math.min(276, Math.max(44, point.x + current.dx))), Math.round(Math.min(236, Math.max(34, point.y + current.dy))));
    };

    const endDrag = () => {
        drag.current = null;
    };

    const items = comp.items;
    // greenery stacked before the first bloom is the back layer: it is rooted under the
    // paper and drawn behind it, so only the fronds that clear the mouth show. Greenery
    // stacked after a bloom is a tip that pushes through the flowers, drawn in place.
    const firstBloom = items.findIndex((it) => !isFoliage(it.f));
    const backCount = firstBloom === -1 ? 0 : firstBloom;
    const blooms = items.map((it, i) => ({ it, i })).filter(({ it }) => !isFoliage(it.f));
    const withLine = (it: Item) => Boolean((it.line ?? '').trim());

    return (
        <svg
            ref={svgRef}
            className={className}
            viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            role="img"
            aria-label="A bouquet"
            xmlns="http://www.w3.org/2000/svg"
        >
            <PaletteDefs />
            <defs>
                <linearGradient id="stem-bundle" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3c5730" />
                    <stop offset="35%" stopColor="#5a7a45" />
                    <stop offset="100%" stopColor="#33492a" />
                </linearGradient>
                <linearGradient id="stem-grad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#3f5c33" />
                    <stop offset="60%" stopColor="#5b7a45" />
                    <stop offset="100%" stopColor="#7d9a5f" />
                </linearGradient>
                {[vesselById(comp.vessel)].map((v) => (
                    <linearGradient key={v.id} id={`wrap-${v.id}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor={v.b} />
                        <stop offset="46%" stopColor={v.a} />
                        <stop offset="100%" stopColor={v.c} />
                    </linearGradient>
                ))}
                {[vesselById(comp.vessel)].map((v) => (
                    <radialGradient key={`v${v.id}`} id={`vase-${v.id}`} cx="34%" cy="30%" r="82%">
                        <stop offset="0%" stopColor={v.b} />
                        <stop offset="55%" stopColor={v.a} />
                        <stop offset="100%" stopColor={v.c} />
                    </radialGradient>
                ))}
                {shadow('bloom-shadow', 3, 3.5, 0.3)}
                {shadow('spray-shadow', 5, 5, 0.18)}
                {shadow('bow-shadow', 4, 4, 0.24)}
            </defs>

            {/* the back layer of greenery sits behind the paper, rooted at the tie */}
            <g className="bq-back-leaves">
                {items.slice(0, backCount).map((item, i) => {
                    const depth = Math.min(1, Math.max(0.74, 0.99 - (item.y - 230) / 300));
                    return (
                        <g
                            key={`b${i}`}
                            transform={`translate(${item.x} ${item.y}) rotate(${item.r}) scale(${item.s})`}
                            filter="url(#spray-shadow)"
                            opacity={depth}
                        >
                            <Spray type={item.f} colour={item.colour} rad={foliageById(item.f).rad} />
                        </g>
                    );
                })}
            </g>

            {/* stems first: they run from the tie up into the bunch */}
            <g className="bq-stems">
                {items.map((item, i) => (
                    <Stem key={i} item={item} index={i} />
                ))}
            </g>

            {/* the vessel sits behind the bunch so the paper mouth wraps it */}
            {vesselById(comp.vessel).kind === 'vase' ? <Vase id={comp.vessel} /> : <Wrap id={comp.vessel} />}

            {/* items in stack order: later items sit in front */}
            <g className="bq-items">
                {items.slice(backCount).map((item, j) => {
                    const i = j + backCount;
                    const dim = selected !== null && selected !== i;
                    if (isFoliage(item.f)) {
                        const depth = Math.min(1, Math.max(0.76, 0.99 - (item.y - 230) / 260));
                        return (
                            <g
                                key={i}
                                transform={`translate(${item.x} ${item.y}) rotate(${item.r}) scale(${item.s})`}
                                filter="url(#spray-shadow)"
                                opacity={dim ? depth * 0.92 : depth}
                                onPointerDown={startDrag(i)}
                                style={{ cursor: interactive ? 'grab' : 'default' }}
                            >
                                <Spray type={item.f} colour={item.colour} rad={foliageById(item.f).rad} />
                            </g>
                        );
                    }
                    const type = flowerById(item.f);
                    return (
                        <g
                            key={i}
                            transform={`translate(${item.x} ${item.y}) rotate(${item.r}) scale(${item.s})`}
                            filter="url(#bloom-shadow)"
                            onPointerDown={startDrag(i)}
                            style={{ cursor: interactive ? 'grab' : 'default' }}
                        >
                            <Bloom type={item.f} colour={item.colour} rad={type.rad} />
                        </g>
                    );
                })}
            </g>

            <Ribbon id={comp.ribbon} />

            {/* tap dots, in stage space so they never scale with the bloom */}
            {showDots ? (
                <g className="bq-dots">
                    {blooms.map(({ it, i }) => {
                        const has = withLine(it);
                        if (linesOnly && !has) return null;
                        return (
                            <g
                                key={`d${i}`}
                                className={`bq-dot${has ? ' is-set' : ''}${selected === i ? ' is-on' : ''}`}
                                onClick={onSelect ? () => onSelect(i) : undefined}
                                style={{ cursor: onSelect ? 'pointer' : 'default' }}
                            >
                                <circle cx={it.x} cy={it.y} r={12} fill="transparent" />
                                <circle cx={it.x} cy={it.y} r={has ? 6.2 : 5} fill="#fffaf4" stroke="#8d5a45" strokeWidth={1.2} />
                                {has ? <circle cx={it.x} cy={it.y} r={2.2} fill="#8d2f3f" /> : null}
                            </g>
                        );
                    })}
                </g>
            ) : null}
        </svg>
    );
}

export function colourSwatch(colour: string) {
    const c = colourById(colour);
    return c.a;
}
