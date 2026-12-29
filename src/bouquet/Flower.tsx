import React from 'react';
import type { FlowerSpec } from './catalog';

const petal = (len: number, wid: number, tip = 0.62): string =>
    `M0,0 C${-wid},${-len * 0.32} ${-wid * 0.86},${-len * tip} 0,${-len} C${wid * 0.86},${-len * tip} ${wid},${-len * 0.32} 0,0 Z`;

type RingOptions = { tip?: number; opacity?: number; stroke?: string };

const ring = (count: number, len: number, wid: number, offset: number, fills: string[], options: RingOptions = {}) =>
    Array.from({ length: count }).map((_, i) => (
        <path
            key={`${count}-${len}-${offset}-${i}`}
            d={petal(len, wid, options.tip ?? 0.62)}
            fill={fills[i % fills.length]}
            opacity={options.opacity ?? 1}
            stroke={options.stroke}
            strokeOpacity={options.stroke ? 0.16 : 0}
            strokeWidth={options.stroke ? 0.7 : 0}
            transform={`rotate(${(360 / count) * i + offset})`}
        />
    ));

function Rose({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(6, 26, 14, 0, [s.a, s.b], { tip: 0.74, stroke: s.c })}
            {ring(6, 20.5, 11, 30, [s.b, s.a], { tip: 0.72 })}
            {ring(5, 15, 8.4, 14, [s.a, s.b], { tip: 0.7 })}
            {ring(4, 9.5, 5.6, 42, [s.b, s.a], { tip: 0.68 })}
            <circle r={3.6} fill={s.c} />
            <circle r={1.6} fill={s.b} opacity={0.75} />
        </g>
    );
}

function Peony({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(9, 25, 17, 0, [s.a, s.b], { tip: 0.8, stroke: s.c })}
            {ring(8, 19, 14, 22, [s.b, s.a], { tip: 0.8, opacity: 0.97 })}
            {ring(6, 13, 10.5, 10, [s.a, s.b], { tip: 0.82 })}
            {ring(4, 7, 6, 40, [s.b], { tip: 0.86 })}
            <circle r={2.8} fill={s.c} />
        </g>
    );
}

function Sunflower({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(15, 28, 7, 0, [s.a, s.b], { tip: 0.55, stroke: s.c })}
            {ring(15, 26, 5.5, 12, [s.b, s.a], { tip: 0.55, opacity: 0.75 })}
            <circle r={11.5} fill={s.c} />
            <circle r={11.5} fill="none" stroke={s.b} strokeWidth={1.2} opacity={0.4} />
            {Array.from({ length: 10 }).map((_, i) => (
                <circle
                    key={i}
                    r={1.05}
                    cx={Math.cos((i / 10) * Math.PI * 2) * 6.2}
                    cy={Math.sin((i / 10) * Math.PI * 2) * 6.2}
                    fill={s.b}
                    opacity={0.5}
                />
            ))}
        </g>
    );
}

function Tulip({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d={petal(26, 12, 0.5)} transform="rotate(-26)" fill={s.a} />
            <path d={petal(26, 12, 0.5)} transform="rotate(26)" fill={s.a} />
            <path d={petal(30, 13, 0.45)} fill={s.b} />
            <path d={petal(19, 7, 0.5)} transform="rotate(-9)" fill={s.a} opacity={0.45} />
            <path d={petal(16, 5, 0.5)} transform="rotate(12)" fill={s.c} opacity={0.25} />
        </g>
    );
}

function Daisy({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(12, 25, 6.2, 0, [s.a, s.b], { tip: 0.45, stroke: s.c })}
            {ring(12, 22, 5, 15, [s.b, s.a], { tip: 0.45, opacity: 0.7 })}
            <circle r={7} fill={s.c} />
            <circle r={3.4} fill={s.b} opacity={0.45} />
        </g>
    );
}

function Ranunculus({ s }: { s: FlowerSpec }) {
    const dots = (count: number, radius: number, dot: number, fills: string[]) =>
        Array.from({ length: count }).map((_, i) => {
            const angle = (i / count) * Math.PI * 2;
            return (
                <circle
                    key={`${count}-${i}`}
                    r={dot}
                    cx={Math.cos(angle) * radius}
                    cy={Math.sin(angle) * radius}
                    fill={fills[i % fills.length]}
                />
            );
        });
    return (
        <g>
            {dots(14, 16, 7, [s.a, s.b])}
            {dots(10, 10, 6, [s.b, s.a])}
            {dots(6, 5.5, 4.6, [s.a, s.b])}
            <circle r={2.8} fill={s.c} />
        </g>
    );
}

function Marigold({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(12, 18, 9, 0, [s.a, s.b], { tip: 0.7, stroke: s.c })}
            {ring(10, 15, 8, 18, [s.b, s.a], { tip: 0.72 })}
            {ring(8, 11, 6.6, 36, [s.a, s.b], { tip: 0.75 })}
            {ring(5, 7, 4.6, 10, [s.b], { tip: 0.8 })}
            <circle r={2.6} fill={s.c} />
        </g>
    );
}

function Lavender({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 C-1,-12 1,-24 0,-38" stroke={s.c} strokeWidth={1.6} fill="none" />
            {Array.from({ length: 8 }).map((_, i) => {
                const y = -6 - i * 4.2;
                const w = 4.6 - i * 0.32;
                return (
                    <g key={i}>
                        <ellipse cx={-w * 0.9} cy={y} rx={w} ry={w * 1.5} fill={i % 2 ? s.a : s.b} transform={`rotate(-24 ${-w * 0.9} ${y})`} />
                        <ellipse cx={w * 0.9} cy={y - 1.6} rx={w} ry={w * 1.5} fill={i % 2 ? s.b : s.a} transform={`rotate(24 ${w * 0.9} ${y - 1.6})`} />
                    </g>
                );
            })}
            <ellipse cy={-40} rx={2.6} ry={4} fill={s.b} />
        </g>
    );
}

function Orchid({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {[0, 72, 144, 216, 288].map((angle, i) => (
                <ellipse key={angle} rx={9} ry={14} cy={-13} fill={i % 2 ? s.b : s.a} transform={`rotate(${angle})`} stroke={s.c} strokeOpacity={0.12} strokeWidth={0.7} />
            ))}
            <circle r={5.6} fill={s.c} />
            <circle r={2.4} fill={s.b} opacity={0.8} />
        </g>
    );
}

function Fern({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 C-2,-14 2,-30 0,-48" stroke={s.c} strokeWidth={1.6} fill="none" />
            {Array.from({ length: 9 }).map((_, i) => {
                const y = -6 - i * 4.6;
                const size = 9 - i * 0.6;
                return (
                    <g key={i}>
                        <path d={petal(size, size * 0.42, 0.55)} transform={`translate(-1.4,${y}) rotate(-64)`} fill={i % 2 ? s.a : s.b} />
                        <path d={petal(size, size * 0.42, 0.55)} transform={`translate(1.4,${y}) rotate(64)`} fill={i % 2 ? s.b : s.a} />
                    </g>
                );
            })}
        </g>
    );
}

function Eucalyptus({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 C2,-14 -2,-30 0,-46" stroke={s.c} strokeWidth={1.6} fill="none" />
            {Array.from({ length: 8 }).map((_, i) => {
                const y = -8 - i * 4.8;
                const side = i % 2 === 0 ? -1 : 1;
                const r = 5.4 - i * 0.3;
                return <circle key={i} cx={side * (5 + r * 0.2)} cy={y} r={r} fill={i % 2 ? s.a : s.b} />;
            })}
            <circle cy={-48} r={3.6} fill={s.b} />
        </g>
    );
}

function SilverLeaves({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 C-1,-16 1,-30 0,-46" stroke={s.c} strokeWidth={1.5} fill="none" />
            {Array.from({ length: 6 }).map((_, i) => {
                const y = -10 - i * 6.4;
                const side = i % 2 === 0 ? -1 : 1;
                return (
                    <path
                        key={i}
                        d={petal(13 - i * 0.7, 4.2, 0.5)}
                        fill={i % 2 ? s.a : s.b}
                        transform={`translate(${side * 1.5},${y}) rotate(${side * 58})`}
                    />
                );
            })}
        </g>
    );
}

function Hydrangea({ s }: { s: FlowerSpec }) {
    const florets: { x: number; y: number; r: number }[] = [];
    const rings = [
        { count: 7, radius: 17, size: 6.6 },
        { count: 8, radius: 10, size: 6.1 },
        { count: 4, radius: 3.6, size: 5.4 },
    ];
    rings.forEach((def, ringIndex) => {
        for (let i = 0; i < def.count; i += 1) {
            const angle = (i / def.count) * Math.PI * 2 + ringIndex * 0.55;
            florets.push({ x: Math.cos(angle) * def.radius, y: Math.sin(angle) * def.radius, r: def.size });
        }
    });
    return (
        <g>
            {florets.map((floret, i) => (
                <g key={i} transform={`translate(${floret.x},${floret.y}) rotate(${(i * 37) % 90})`}>
                    {[0, 90, 180, 270].map((angle) => (
                        <ellipse
                            key={angle}
                            rx={floret.r * 0.6}
                            ry={floret.r}
                            cy={-floret.r * 0.62}
                            fill={i % 3 === 0 ? s.b : s.a}
                            transform={`rotate(${angle})`}
                            opacity={0.95}
                        />
                    ))}
                    <circle r={floret.r * 0.26} fill={s.c} opacity={0.45} />
                </g>
            ))}
        </g>
    );
}

function Anemone({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(8, 25, 11.5, 0, [s.a, s.b], { tip: 0.82, stroke: s.c })}
            {ring(6, 17, 9, 22, [s.b, s.a], { tip: 0.84 })}
            <circle r={7.4} fill={s.c} />
            {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i / 12) * Math.PI * 2;
                return (
                    <line
                        key={i}
                        x1={0}
                        y1={0}
                        x2={Math.cos(angle) * 6.6}
                        y2={Math.sin(angle) * 6.6}
                        stroke={s.b}
                        strokeWidth={0.8}
                        opacity={0.7}
                    />
                );
            })}
            <circle r={2.2} fill={s.b} opacity={0.85} />
        </g>
    );
}

function Carnation({ s }: { s: FlowerSpec }) {
    const layers = [
        { count: 11, len: 23, wid: 8, offset: 0, fill: s.a },
        { count: 10, len: 19, wid: 7.2, offset: 16, fill: s.b },
        { count: 8, len: 15, wid: 6.4, offset: 32, fill: s.a },
        { count: 6, len: 11, wid: 5.4, offset: 8, fill: s.b },
        { count: 4, len: 7, wid: 4.4, offset: 24, fill: s.a },
    ];
    return (
        <g>
            {layers.map((layer, li) => (
                <g key={li} opacity={0.96 - li * 0.02}>
                    {ring(layer.count, layer.len, layer.wid, layer.offset, [layer.fill], { tip: 0.92, stroke: s.c })}
                </g>
            ))}
            <circle r={2.2} fill={s.c} opacity={0.55} />
        </g>
    );
}

function Lily({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(6, 30, 9.5, 0, [s.a, s.b], { tip: 0.3, stroke: s.c })}
            {ring(6, 20, 6.5, 30, [s.b, s.a], { tip: 0.34, opacity: 0.85 })}
            {Array.from({ length: 5 }).map((_, i) => {
                const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * 13;
                const y = Math.sin(angle) * 13;
                return (
                    <g key={i}>
                        <line x1={0} y1={0} x2={x} y2={y} stroke={s.c} strokeWidth={0.9} opacity={0.5} />
                        <ellipse cx={x} cy={y} rx={1.8} ry={1.2} fill={s.c} opacity={0.75} transform={`rotate(${(angle * 180) / Math.PI} ${x} ${y})`} />
                    </g>
                );
            })}
        </g>
    );
}

function Iris({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {[0, 120, 240].map((angle) => (
                <path
                    key={angle}
                    d={petal(24, 9, 0.42)}
                    fill={s.a}
                    transform={`rotate(${angle - 90})`}
                    stroke={s.c}
                    strokeOpacity={0.14}
                    strokeWidth={0.6}
                />
            ))}
            {[60, 180, 300].map((angle) => (
                <ellipse key={angle} rx={7} ry={13} cy={-16} fill={s.b} transform={`rotate(${angle}) translate(0,-4)`} opacity={0.92} />
            ))}
            <circle r={3.4} fill={s.c} />
            <circle r={1.6} fill={s.b} opacity={0.7} />
        </g>
    );
}

function Dahlia({ s }: { s: FlowerSpec }) {
    const layers = [
        { count: 12, len: 30, wid: 6.4, offset: 0 },
        { count: 11, len: 25, wid: 5.8, offset: 15 },
        { count: 9, len: 20, wid: 5.2, offset: 7 },
        { count: 7, len: 15, wid: 4.6, offset: 22 },
        { count: 5, len: 10, wid: 4, offset: 11 },
    ];
    return (
        <g>
            {layers.map((layer, li) => (
                <g key={li}>
                    {ring(layer.count, layer.len, layer.wid, layer.offset, [li % 2 ? s.b : s.a], { tip: 0.32, stroke: s.c })}
                </g>
            ))}
            <circle r={2.6} fill={s.c} />
        </g>
    );
}

function Poppy({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(4, 27, 21, 45, [s.a, s.b], { tip: 0.7, opacity: 0.96 })}
            {ring(4, 23, 18, 0, [s.b, s.a], { tip: 0.72, opacity: 0.9 })}
            <circle r={7.6} fill={s.c} />
            {Array.from({ length: 9 }).map((_, i) => {
                const angle = (i / 9) * Math.PI * 2;
                return <circle key={i} r={1.1} cx={Math.cos(angle) * 4.6} cy={Math.sin(angle) * 4.6} fill={s.b} opacity={0.5} />;
            })}
        </g>
    );
}

function Camellia({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(7, 24, 13, 0, [s.a, s.b], { tip: 0.88, stroke: s.c })}
            {ring(6, 18, 11, 26, [s.b, s.a], { tip: 0.9 })}
            {ring(5, 12, 8.5, 14, [s.a, s.b], { tip: 0.9 })}
            {ring(3, 6.5, 5.5, 30, [s.b], { tip: 0.9 })}
            <circle r={2} fill={s.c} opacity={0.65} />
        </g>
    );
}

function Cosmos({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(8, 24, 12, 0, [s.a, s.b], { tip: 0.62, stroke: s.c })}
            {ring(8, 15, 8, 22, [s.b, s.a], { tip: 0.66, opacity: 0.9 })}
            <circle r={6.4} fill={s.c} />
            <circle r={3.2} fill={s.b} opacity={0.4} />
        </g>
    );
}

function Cornflower({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(14, 23, 4.6, 0, [s.a, s.b], { tip: 0.42, stroke: s.c })}
            {ring(11, 17, 4, 13, [s.b, s.a], { tip: 0.44, opacity: 0.9 })}
            {ring(7, 10, 3.4, 26, [s.a], { tip: 0.5 })}
            <circle r={3.4} fill={s.c} />
        </g>
    );
}

function Sakura({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(5, 22, 13, 0, [s.a, s.b], { tip: 0.66, stroke: s.c })}
            {[0, 72, 144, 216, 288].map((angle) => (
                <circle key={angle} r={2.3} cy={-19} fill="#fffdf6" opacity={0.8} transform={`rotate(${angle})`} />
            ))}
            {Array.from({ length: 7 }).map((_, i) => {
                const angle = (i / 7) * Math.PI * 2;
                return (
                    <line
                        key={i}
                        x1={0}
                        y1={0}
                        x2={Math.cos(angle) * 9}
                        y2={Math.sin(angle) * 9}
                        stroke={s.c}
                        strokeWidth={0.7}
                        opacity={0.45}
                    />
                );
            })}
            <circle r={2.2} fill={s.c} opacity={0.55} />
        </g>
    );
}

function Gardenia({ s }: { s: FlowerSpec }) {
    return (
        <g>
            {ring(6, 24, 13, 0, [s.a, s.b], { tip: 0.9, stroke: s.c })}
            {ring(6, 18, 11, 30, [s.b, s.a], { tip: 0.92 })}
            {ring(5, 13, 9, 15, [s.a, s.b], { tip: 0.94 })}
            {ring(4, 8.5, 7, 40, [s.b], { tip: 0.96 })}
            <circle r={2.2} fill={s.c} opacity={0.45} />
        </g>
    );
}

function Olive({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 C-2,-16 2,-32 0,-48" stroke={s.c} strokeWidth={1.5} fill="none" />
            {Array.from({ length: 7 }).map((_, i) => {
                const y = -8 - i * 5.6;
                const side = i % 2 === 0 ? -1 : 1;
                return (
                    <ellipse
                        key={i}
                        cx={side * 5.6}
                        cy={y}
                        rx={3.1}
                        ry={7.6}
                        fill={i % 2 ? s.a : s.b}
                        transform={`rotate(${side * 26} ${side * 5.6} ${y})`}
                    />
                );
            })}
            <circle cx={4.4} cy={-16} r={2.4} fill={s.c} opacity={0.7} />
            <circle cx={-4.6} cy={-27} r={2.1} fill={s.c} opacity={0.55} />
        </g>
    );
}

function Ruscus({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 L0,-50" stroke={s.c} strokeWidth={1.4} fill="none" />
            {Array.from({ length: 8 }).map((_, i) => {
                const y = -6 - i * 5.6;
                const side = i % 2 === 0 ? -1 : 1;
                const len = 15 - i * 0.7;
                return (
                    <path
                        key={i}
                        d={petal(len, 3.2, 0.4)}
                        fill={i % 2 ? s.a : s.b}
                        transform={`translate(${side * 0.8},${y}) rotate(${side * 42})`}
                    />
                );
            })}
            <path d={petal(12, 2.8, 0.4)} fill={s.b} transform="translate(0,-44)" />
        </g>
    );
}

function Palm({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 L0,-14" stroke={s.c} strokeWidth={1.6} fill="none" />
            {[-46, -30, -14, 0, 14, 30, 46].map((angle, i) => (
                <path
                    key={angle}
                    d={petal(34 - Math.abs(angle) * 0.18, 4.2, 0.3)}
                    fill={i % 2 ? s.a : s.b}
                    transform={`translate(0,-13) rotate(${angle})`}
                />
            ))}
        </g>
    );
}

function Ivy({ s }: { s: FlowerSpec }) {
    const leaf = 'M0,0 C-7,-3 -10,-10 -5,-13 C-9,-16 -6,-22 0,-20 C6,-22 9,-16 5,-13 C10,-10 7,-3 0,0 Z';
    return (
        <g>
            <path d="M0,0 C3,-14 -3,-28 0,-42" stroke={s.c} strokeWidth={1.4} fill="none" />
            {Array.from({ length: 5 }).map((_, i) => {
                const y = -10 - i * 7;
                const side = i % 2 === 0 ? -1 : 1;
                return (
                    <path
                        key={i}
                        d={leaf}
                        fill={i % 2 ? s.a : s.b}
                        transform={`translate(${side * 6},${y}) rotate(${side * 22}) scale(${1 - i * 0.08})`}
                    />
                );
            })}
            <path d={leaf} fill={s.b} transform="translate(0,-44) scale(0.8)" />
        </g>
    );
}

function Wheat({ s }: { s: FlowerSpec }) {
    return (
        <g>
            <path d="M0,0 C-1,-16 1,-30 0,-42" stroke={s.c} strokeWidth={1.3} fill="none" />
            {Array.from({ length: 9 }).map((_, i) => {
                const y = -10 - i * 3.8;
                const side = i % 2 === 0 ? -1 : 1;
                return (
                    <ellipse
                        key={i}
                        cx={side * 2.6}
                        cy={y}
                        rx={2.1}
                        ry={3.6}
                        fill={i % 2 ? s.a : s.b}
                        transform={`rotate(${side * 28} ${side * 2.6} ${y})`}
                    />
                );
            })}
            <ellipse cy={-46} rx={2} ry={4.4} fill={s.b} />
        </g>
    );
}

function BabysBreath({ s }: { s: FlowerSpec }) {
    const points = [
        { x: 0, y: -44, r: 3 },
        { x: -9, y: -36, r: 2.6 },
        { x: 9, y: -34, r: 2.6 },
        { x: -16, y: -26, r: 2.2 },
        { x: 15, y: -24, r: 2.2 },
        { x: -6, y: -22, r: 2.4 },
        { x: 5, y: -16, r: 2.2 },
        { x: -20, y: -14, r: 1.9 },
        { x: 20, y: -12, r: 1.9 },
        { x: 0, y: -8, r: 2.1 },
    ];
    return (
        <g>
            <path
                d="M0,0 L0,-30 M0,-22 L-14,-28 M0,-20 L14,-26 M0,-14 L-19,-16 M0,-12 L19,-14"
                stroke={s.c}
                strokeWidth={1}
                fill="none"
                opacity={0.75}
            />
            {points.map((point, i) => (
                <g key={i}>
                    <circle cx={point.x} cy={point.y} r={point.r} fill={i % 3 ? s.a : s.b} />
                    <circle cx={point.x} cy={point.y} r={point.r * 0.38} fill={s.c} opacity={0.22} />
                </g>
            ))}
        </g>
    );
}

const ART: Record<string, (props: { s: FlowerSpec }) => React.JSX.Element> = {
    rose: Rose,
    peony: Peony,
    sunflower: Sunflower,
    tulip: Tulip,
    daisy: Daisy,
    ranunculus: Ranunculus,
    marigold: Marigold,
    lavender: Lavender,
    orchid: Orchid,
    hydrangea: Hydrangea,
    anemone: Anemone,
    carnation: Carnation,
    lily: Lily,
    iris: Iris,
    dahlia: Dahlia,
    poppy: Poppy,
    camellia: Camellia,
    cosmos: Cosmos,
    cornflower: Cornflower,
    sakura: Sakura,
    gardenia: Gardenia,
    fern: Fern,
    eucalyptus: Eucalyptus,
    silver: SilverLeaves,
    olive: Olive,
    ruscus: Ruscus,
    palm: Palm,
    ivy: Ivy,
    wheat: Wheat,
    babysbreath: BabysBreath,
};


export function FlowerHead({ spec }: { spec: FlowerSpec }) {
    const Art = ART[spec.id] ?? Rose;
    const rad = spec.rad;
    return (
        <g className="bq-flower">
            <Art s={spec} />
            <circle r={rad} fill="url(#bqShade)" />
            <defs>
                <radialGradient id="bqShade" cx="34%" cy="26%" r="80%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
                    <stop offset="34%" stopColor="#ffffff" stopOpacity="0.06" />
                    <stop offset="72%" stopColor="#5c1830" stopOpacity="0.07" />
                    <stop offset="100%" stopColor="#430d22" stopOpacity="0.17" />
                </radialGradient>
            </defs>
        </g>
    );
}
