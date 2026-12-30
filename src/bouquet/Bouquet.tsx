import React from 'react';
import { STAGE, type Composition, type Item, colourById, isFoliage } from './palette';
import { paintBouquet, preload } from './engine';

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

/**
 * The bouquet.
 *
 * The art is painted on a canvas by the engine, which draws stems, paper, heads and
 * ribbon into one surface in real depth order. A transparent SVG sits on top for the
 * things that are not paint: the tap dots and the drag handles. Splitting it that way
 * keeps the picture one continuous surface, which is what the old stack of SVG layers
 * could not be.
 */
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
    const frameRef = React.useRef<HTMLDivElement | null>(null);
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const drag = React.useRef<{ index: number; dx: number; dy: number } | null>(null);
    // a tick that changes when a cut-out lands, so the paint effect runs again
    const [tick, bump] = React.useState(0);
    const [shown, setShown] = React.useState(false);

    // paint whenever the composition changes, an image lands, or the box resizes
    React.useEffect(() => {
        preload(comp);
        const canvas = canvasRef.current;
        const frame = frameRef.current;
        if (!canvas || !frame) return;

        const paint = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 3);
            const rect = frame.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const w = Math.min(1600, Math.round(rect.width * dpr));
            const h = Math.round((w * rect.height) / rect.width);
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }
            const complete = paintBouquet(canvas, comp, () => bump((v) => v + 1));
            // a half-loaded bunch is worse than an empty card: hold the frame until
            // every cut-out is in, then let it fade in
            if (complete) setShown(true);
        };

        paint();
        const observer = new ResizeObserver(paint);
        observer.observe(frame);
        // if a cut-out is slow or never arrives, show what we have rather than
        // leave the card empty
        const fallback = window.setTimeout(() => setShown(true), 700);
        return () => {
            observer.disconnect();
            window.clearTimeout(fallback);
        };
    }, [comp, tick]);

    const toStage = (clientX: number, clientY: number) => {
        const frame = frameRef.current;
        if (!frame) return { x: STAGE.bindX, y: 160 };
        const rect = frame.getBoundingClientRect();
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
        onMove(
            current.index,
            Math.round(Math.min(276, Math.max(44, point.x + current.dx))),
            Math.round(Math.min(236, Math.max(34, point.y + current.dy))),
        );
    };

    const endDrag = () => {
        drag.current = null;
    };

    const blooms = comp.items.map((it, i) => ({ it, i })).filter(({ it }) => !isFoliage(it.f));
    const withLine = (it: Item) => Boolean((it.line ?? '').trim());

    return (
        <div
            ref={frameRef}
            className={className}
            style={{ position: 'relative', width: '100%', aspectRatio: `${STAGE.w} / ${STAGE.h}` }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    opacity: shown ? 1 : 0,
                    transition: 'opacity 240ms ease',
                }}
                role="img"
                aria-label="A bouquet"
            />
            <svg
                className="bq-svg"
                viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerLeave={endDrag}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* the drag surface: a stem can be picked up anywhere on its flower */}
                {interactive
                    ? comp.items.map((item, i) => (
                          <circle
                              key={`h${i}`}
                              cx={item.x}
                              cy={item.y}
                              r={isFoliage(item.f) ? 16 : 15}
                              fill="transparent"
                              onPointerDown={startDrag(i)}
                              style={{ cursor: 'grab', touchAction: 'none' }}
                          />
                      ))
                    : null}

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
                                    <circle cx={it.x} cy={it.y} r={13} fill="transparent" />
                                    <circle
                                        cx={it.x}
                                        cy={it.y}
                                        r={has ? 4.6 : 3.6}
                                        fill="#fffaf4"
                                        stroke="#8d5a45"
                                        strokeWidth={1}
                                        opacity={selected === i || has ? 0.95 : 0.55}
                                    />
                                    {has ? <circle cx={it.x} cy={it.y} r={1.6} fill="#8d2f3f" /> : null}
                                </g>
                            );
                        })}
                    </g>
                ) : null}
            </svg>
        </div>
    );
}

export function colourSwatch(colour: string) {
    const c = colourById(colour);
    return c.a;
}
