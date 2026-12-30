// Where every stem goes.
//
// A bunch is not a scatter of flowers: it is rows, gathered at one tie. This file
// lays the blooms out in rows that narrow toward the top, each row offset from the
// one above it, each flower turned slightly outward, and the whole thing swayed by
// a pose number so the same flowers can be re-gathered a different way without
// changing what is in the bouquet.
//
// Greenery gets its own three places: one heavy on the left, one lighter and higher
// on the right, one small behind the crown. Deliberately uneven, because a bunch
// with a sprig mirrored on each side looks arranged by a machine.

import { FLOWER_TYPES, FOLIAGE_TYPES, STAGE, flowerById, foliageById, isFoliage, type Item } from './palette';

export type Pose = number;

/** How many blooms go in each row, from the crown down. */
function rowShape(count: number): number[] {
    if (count <= 1) return [1];
    if (count <= 3) return [1, 2].slice(0, count === 1 ? 1 : 2);
    if (count <= 7) return [2, 3, 2];
    if (count <= 11) return [3, 4, 3];
    return [3, 5, 4];
}

/** The y of each row, the horizontal gap between flowers, and the head size. */
function rowMetrics(rows: number) {
    if (rows <= 1) return { ys: [160], spread: 0, width: 70 };
    if (rows === 2) return { ys: [128, 194], spread: 58, width: 78 };
    if (rows === 3) return { ys: [100, 150, 198], spread: 50, width: 76 };
    return { ys: [88, 128, 168, 206], spread: 45, width: 68 };
}

/**
 * Lay the blooms out and put the greenery where a florist would.
 * Greens keep their order; blooms are placed by row, crown first.
 */
export function arrange(items: Item[], pose: Pose = 0): Item[] {
    const blooms = items.filter((item) => !isFoliage(item.f));
    const greens = items.filter((item) => isFoliage(item.f));

    const shape = rowShape(blooms.length);
    const rows = shape.length;
    const metrics = rowMetrics(rows);
    // hand out the blooms row by row, never leaving a row empty while a lower one has stems
    const caps = shape.slice();
    let left = blooms.length;
    for (let row = 0; row < caps.length; row += 1) {
        const remainingRows = caps.length - row - 1;
        caps[row] = Math.min(caps[row], Math.max(0, left - remainingRows));
        left -= caps[row];
    }

    const placed: Item[] = [];
    let index = 0;
    for (let row = 0; row < rows; row += 1) {
        const columns = caps[row];
        if (!columns) continue;
        const spread = columns <= 2 ? metrics.spread + 8 : columns === 3 ? metrics.spread : metrics.spread - 4;
        for (let column = 0; column < columns; column += 1) {
            const slot = column - (columns - 1) / 2;
            const phase = index * 2.19 + pose * 1.38;
            const sway = Math.sin(phase);
            const lift = Math.cos(phase);
            const source = blooms[(index + pose) % blooms.length];
            const rad = flowerById(source.f).rad;
            // the row decides the head size, so every flower sits in the bunch at the
            // same visual weight no matter which flower it is
            const width = metrics.width - row * 3 + lift * 3;
            placed.push({
                ...source,
                x: Math.round(STAGE.bindX + slot * spread + (row % 2 ? 5 : -5) + sway * 5),
                y: Math.round(metrics.ys[row] + Math.abs(slot) * 6 + lift * 4),
                r: Math.round(slot * 8 + sway * 9),
                s: Math.round((width / (rad * 2.05)) * 100) / 100,
            });
            index += 1;
        }
    }

    // greenery: heavy left, lighter and higher right, small behind the crown
    const greenPlaces: [number, number, number, number][] = [
        [96, 156, -44, 1.75],
        [226, 142, 38, 1.35],
        [160, 104, 4, 1.15],
        [82, 120, -60, 1.25],
        [238, 176, 54, 1.05],
    ];
    const laidGreens = greens.map((green, i) => {
        const [x, y, r, s] = greenPlaces[i % greenPlaces.length];
        const wobble = Math.sin((i + pose) * 1.7) * 4;
        return { ...green, x: Math.round(x + wobble), y: Math.round(y + wobble * 0.6), r, s };
    });

    // greens first so the painter's depth sort sees them behind the blooms
    return [...laidGreens, ...placed];
}

/** The set of greens a chosen greenery option lays down. */
export const GREEN_SETS: { id: string; name: string; stems: string[] }[] = [
    { id: 'eucalyptus', name: 'Eucalyptus', stems: ['eucalyptus', 'eucalyptus', 'eucalyptus'] },
    { id: 'ruscus', name: 'Ruscus', stems: ['ruscus', 'ruscus', 'ruscus'] },
    { id: 'fern', name: 'Fern', stems: ['fern', 'fern', 'fern'] },
    { id: 'mix', name: 'Mix', stems: ['eucalyptus', 'ruscus', 'fern'] },
    { id: 'none', name: 'None', stems: [] },
];

/** Which greenery option a set of stems came from, or null when it was hand-made. */
export function greenSetOf(items: Item[]): string | null {
    const greens = items.filter((item) => isFoliage(item.f)).map((item) => item.f);
    const found = GREEN_SETS.find((set) => set.stems.length === greens.length && set.stems.every((kind, i) => kind === greens[i]));
    return found ? found.id : greens.length === 0 ? 'none' : null;
}

/** A surprise bouquet: a few kinds, a colour story, and a greenery set. */
export function surprise(): { items: Item[]; pose: Pose } {
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
    const flowers = [...FLOWER_TYPES].sort(() => Math.random() - 0.5).slice(0, 4);
    const greens = pick(GREEN_SETS.filter((set) => set.id !== 'none'));
    const count = 7 + Math.floor(Math.random() * 4);
    const items: Item[] = greens.stems.map((f) => ({ f, colour: 'green', x: 0, y: 0, r: 0, s: 1 }));
    for (let i = 0; i < count; i += 1) {
        const flower = flowers[i % flowers.length];
        items.push({ f: flower.id, colour: pick(flower.colours), x: 0, y: 0, r: 0, s: 1 });
    }
    return { items: arrange(items, Math.floor(Math.random() * 12)), pose: 0 };
}

/** Every foliage id we can draw, for the greenery row. */
export const GREENS = FOLIAGE_TYPES;
