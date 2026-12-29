import React from 'react';
import type { Stem } from '../lib/payload';
import { STAGE, byId, paperById, ribbonById } from './catalog';
import { FlowerHead } from './Flower';

type Props = {
    stems: Stem[];
    paper: string;
    ribbon: string;
    animate?: boolean;
    interactive?: boolean;
    selected?: number | null;
    onMove?: (index: number, x: number, y: number) => void;
    onSelect?: (index: number | null) => void;
    className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function Paper({ id }: { id: string }) {
    const paper = paperById(id);
    return (
        <g className="bq-paper">
            {/* the back sheet, a little wider and lighter */}
            <path
                d="M150,292 C124,264 84,222 64,174 Q150,206 236,174 C216,222 176,264 150,292 Z"
                fill={paper.b}
            />
            {/* the front sheet */}
            <path
                d="M150,284 C128,258 100,226 92,196 Q150,218 208,196 C200,226 172,258 150,284 Z"
                fill={paper.a}
                stroke={paper.edge}
                strokeWidth={1}
                strokeOpacity={0.45}
            />
            {/* the fold of the top edge */}
            <path
                d="M92,196 Q150,218 208,196 Q150,208 92,196 Z"
                fill={paper.edge}
                opacity={0.3}
            />
            {/* creases running down to the tie */}
            <path d="M92,196 C110,220 130,248 150,282" stroke={paper.edge} strokeWidth={1} opacity={0.16} fill="none" />
            <path d="M208,196 C190,220 170,248 150,282" stroke={paper.edge} strokeWidth={1} opacity={0.2} fill="none" />
            <path d="M150,284 L150,210" stroke={paper.edge} strokeWidth={1} opacity={0.14} />
            {/* the lit right-hand sheet */}
            <path d="M208,196 C200,226 172,258 150,284 C180,256 196,226 202,200 Z" fill="#ffffff" opacity={0.3} />
        </g>
    );
}

function Ribbon({ id, delay }: { id: string; delay: number }) {
    const ribbon = ribbonById(id);
    return (
        <g className="bq-ribbon" style={{ ['--d' as string]: `${delay}ms` }}>
            <path d="M128,248 L172,248 L168,266 L132,266 Z" fill={ribbon.a} />
            <path d="M128,248 L172,248 L171,253 L129,253 Z" fill={ribbon.b} opacity={0.6} />
            <path d="M150,264 C143,274 139,281 136,288 L144,289 C147,281 149,275 155,269 Z" fill={ribbon.a} />
            <path d="M150,264 C157,273 162,280 165,286 L158,288 C154,280 151,274 145,269 Z" fill={ribbon.b} />
            <path d="M150,259 C137,251 128,254 127,260 C126,266 136,269 150,264 Z" fill={ribbon.b} />
            <path d="M150,259 C163,251 172,254 173,260 C174,266 164,269 150,264 Z" fill={ribbon.b} />
            <ellipse cx={150} cy={260} rx={5.8} ry={5} fill={ribbon.a} />
            <ellipse cx={149} cy={258.5} rx={2.2} ry={1.8} fill={ribbon.b} opacity={0.55} />
        </g>
    );
}

export function Bouquet({
    stems,
    paper,
    ribbon,
    animate = false,
    interactive = false,
    selected = null,
    onMove,
    onSelect,
    className,
}: Props) {
    const svgRef = React.useRef<SVGSVGElement | null>(null);
    const drag = React.useRef<{ index: number; dx: number; dy: number } | null>(null);

    const toStage = (clientX: number, clientY: number) => {
        const svg = svgRef.current;
        if (!svg) return { x: 150, y: 120 };
        const rect = svg.getBoundingClientRect();
        const scale = Math.min(rect.width / STAGE.w, rect.height / STAGE.h);
        const offsetX = (rect.width - STAGE.w * scale) / 2;
        const offsetY = (rect.height - STAGE.h * scale) / 2;
        return {
            x: (clientX - rect.left - offsetX) / scale,
            y: (clientY - rect.top - offsetY) / scale,
        };
    };

    const onPointerDown = (index: number) => (event: React.PointerEvent<SVGGElement>) => {
        if (!interactive) return;
        event.preventDefault();
        const head = stems[index];
        const point = toStage(event.clientX, event.clientY);
        drag.current = { index, dx: head.x - point.x, dy: head.y - point.y };
        onSelect?.(index);
        (event.target as Element).setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
        const current = drag.current;
        if (!current || !onMove) return;
        const point = toStage(event.clientX, event.clientY);
        onMove(
            current.index,
            clamp(Math.round(point.x + current.dx), 52, 248),
            clamp(Math.round(point.y + current.dy), 30, 148),
        );
    };

    const endDrag = () => {
        drag.current = null;
    };

    const headDelay = (index: number) => 240 + index * 230;

    return (
        <svg
            ref={svgRef}
            className={`bq-svg${animate ? ' bq-anim' : ''}${className ? ` ${className}` : ''}`}
            viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}
            role="img"
            aria-label="A bouquet of flowers"
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            onPointerCancel={endDrag}
        >
            <defs>
                <filter id="bq-shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#4d3533" floodOpacity="0.16" />
                </filter>
                <radialGradient id="bq-sheen" cx="34%" cy="26%" r="64%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                    <stop offset="55%" stopColor="#ffffff" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="bq-glow" cx="50%" cy="40%" r="58%">
                    <stop offset="0%" stopColor="#fffaf1" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#fffaf1" stopOpacity="0" />
                </radialGradient>
            </defs>

            <ellipse className="bq-glow" cx={150} cy={150} rx={134} ry={124} fill="url(#bq-glow)" />

            <g>
                {stems.map((stem, index) => {
                    const bend = (stem.x - STAGE.bindX) * 0.45;
                    return (
                        <path
                            key={`stem-${index}`}
                            className="bq-stem"
                            d={`M${STAGE.bindX},${STAGE.bindY} C${STAGE.bindX + bend},${STAGE.bindY - 44} ${stem.x - bend * 0.4},${stem.y + 40} ${stem.x},${stem.y}`}
                            stroke="#6d7f5d"
                            strokeWidth={2.3}
                            strokeLinecap="round"
                            fill="none"
                            pathLength={100}
                            style={{ ['--d' as string]: `${120 + index * 40}ms` }}
                        />
                    );
                })}

            </g>

            <g filter="url(#bq-shadow)">
                <Paper id={paper} />
                <Ribbon id={ribbon} delay={animate ? 240 + stems.length * 230 : 0} />
            </g>

            <g filter="url(#bq-shadow)">
                {stems.map((stem, index) => {
                    const spec = byId(stem.f);
                    return (
                        <g
                            key={`head-${index}`}
                            transform={`translate(${stem.x},${stem.y})`}
                            className={`bq-head-wrap${selected === index ? ' is-selected' : ''}`}
                            style={{ touchAction: 'none', cursor: interactive ? 'grab' : 'default' }}
                            onPointerDown={onPointerDown(index)}
                        >
                            <g className="bq-head" style={{ ['--d' as string]: `${headDelay(index)}ms` }}>
                                <g transform={`rotate(${stem.r}) scale(${stem.s})`}>
                                    <FlowerHead spec={spec} />
                                    <circle
                                        r={spec.rad * 0.92}
                                        cx={-spec.rad * 0.14}
                                        cy={-spec.rad * 0.6}
                                        fill="url(#bq-sheen)"
                                        opacity={spec.kind === 'flower' ? 0.55 : 0.32}
                                    />
                                </g>
                            </g>
                            {selected === index ? <circle r={spec.rad + 8} className="bq-select-ring" /> : null}
                        </g>
                    );
                })}
            </g>
        </svg>
    );
}
