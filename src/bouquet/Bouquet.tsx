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

const shadow = (id: string, dy = 7, blur = 7, opacity = 0.22) => (
    <filter id={id} x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy={dy} stdDeviation={blur} floodColor="#2a1208" floodOpacity={opacity} />
    </filter>
);

function Wrap({ id }: { id: string }) {
    const v = vesselById(id);
    return (
        <g className="bq-vessel">
            {/* the cone, lit from the left */}
            <path d="M160,392 C118,340 74,286 58,236 Q160,272 262,236 C246,286 202,340 160,392 Z" fill={`url(#wrap-${v.id})`} />
            {/* the back lip of the paper, giving the bunch a mouth */}
            <path d="M58,236 Q160,272 262,236 Q160,252 58,236 Z" fill={v.c} opacity={0.35} />
            {/* folds */}
            <path d="M110,254 C124,296 144,346 160,390" stroke={v.edge} strokeWidth={1.6} opacity={0.22} fill="none" />
            <path d="M210,254 C196,296 176,346 160,390" stroke={v.edge} strokeWidth={1.6} opacity={0.26} fill="none" />
            <path d="M74,240 C92,290 124,346 152,388" stroke={v.edge} strokeWidth={1.1} opacity={0.12} fill="none" />
            <path d="M246,240 C228,290 196,346 168,388" stroke={v.edge} strokeWidth={1.1} opacity={0.14} fill="none" />
            {/* the lit face */}
            <path d="M160,392 C118,340 74,286 58,236 Q108,254 132,258 C138,308 148,352 160,392 Z" fill="#ffffff" opacity={0.18} />
            {/* a soft shadow where the bunch meets the paper */}
            <ellipse cx={160} cy={244} rx={96} ry={14} fill={v.edge} opacity={0.22} />
        </g>
    );
}

function Vase({ id }: { id: string }) {
    const v = vesselById(id);
    return (
        <g className="bq-vessel">
            <path
                d="M104,252 C96,282 88,320 96,352 C104,380 132,390 160,390 C188,390 216,380 224,352 C232,320 224,282 216,252 Z"
                fill={`url(#vase-${v.id})`}
            />
            <ellipse cx={160} cy={252} rx={56} ry={11} fill={v.b} opacity={0.9} />
            <ellipse cx={160} cy={252} rx={48} ry={8} fill={v.c} opacity={0.55} />
            {/* highlight down the left of the glass */}
            <path d="M112,268 C106,300 104,336 112,360 C118,376 126,382 132,384 C118,360 112,312 116,268 Z" fill="#ffffff" opacity={0.34} />
            <path d="M212,270 C218,304 218,338 210,362" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={5} fill="none" strokeLinecap="round" />
            <ellipse cx={160} cy={386} rx={64} ry={9} fill={v.edge} opacity={0.25} />
        </g>
    );
}

function Ribbon({ id }: { id: string }) {
    const r = ribbonById(id);
    return (
        <g className="bq-ribbon" filter="url(#bow-shadow)">
            <path d="M124,268 L196,268 L190,288 L130,288 Z" fill={r.a} />
            <path d="M124,268 L196,268 L194,274 L126,274 Z" fill={r.b} opacity={0.55} />
            <path d="M160,286 C150,300 144,312 140,324 L150,326 C154,312 157,300 165,290 Z" fill={r.a} />
            <path d="M160,286 C170,299 178,310 182,320 L173,324 C168,312 164,300 156,290 Z" fill={r.b} />
            <path d="M160,278 C143,268 130,272 129,280 C128,288 142,292 160,284 Z" fill={r.b} />
            <path d="M160,278 C177,268 190,272 191,280 C192,288 178,292 160,284 Z" fill={r.b} />
            <ellipse cx={160} cy={280} rx={7} ry={6} fill={r.a} />
            <ellipse cx={158.6} cy={278} rx={2.6} ry={2.1} fill={r.b} opacity={0.6} />
        </g>
    );
}

function Stem({ item, index }: { item: Item; index: number }) {
    const spread = (item.x - STAGE.bindX) * 0.5;
    const midX = STAGE.bindX + spread * 0.55;
    const midY = (STAGE.bindY + item.y) / 2;
    return (
        <path
            key={`s${index}`}
            d={`M${STAGE.bindX},${STAGE.bindY + 6} Q${midX},${midY} ${item.x},${item.y}`}
            stroke="url(#stem-grad)"
            strokeWidth={isFoliage(item.f) ? 1.9 : 2.4}
            fill="none"
            strokeLinecap="round"
            opacity={0.92}
        />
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
                {shadow('bloom-shadow')}
                {shadow('spray-shadow', 5, 5, 0.18)}
                {shadow('bow-shadow', 4, 4, 0.24)}
            </defs>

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
                {items.map((item, i) => {
                    const dim = selected !== null && selected !== i;
                    if (isFoliage(item.f)) {
                        return (
                            <g
                                key={i}
                                transform={`translate(${item.x} ${item.y}) rotate(${item.r}) scale(${item.s})`}
                                filter="url(#spray-shadow)"
                                opacity={dim ? 0.92 : 1}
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
