// The catalogue the builder and the renderer share.
//
// A bouquet is a vessel, a ribbon, and an ordered stack of items. Each item is a
// flower head or a spray of greenery, with its own colour, position on the stage,
// rotation, scale and (for flowers) the line the sender writes on it.
//
// The stage is 320 x 420 units. Blooms live between y 30 and y 250, the vessel
// takes over below that.

export const STAGE = { w: 320, h: 420, bindX: 160, bindY: 306 };

export type Colour = { id: string; name: string; a: string; b: string; c: string };

/** One palette for every flower: base, light and deep. Gradients are built from these. */
export const COLOURS: Colour[] = [
    { id: 'red', name: 'Red', a: '#a81f38', b: '#e05a6b', c: '#5d0a18' },
    { id: 'blush', name: 'Blush', a: '#d97a94', b: '#f6b9c9', c: '#a84a66' },
    { id: 'ivory', name: 'Ivory', a: '#e9dcc3', b: '#f8f0e0', c: '#bda57e' },
    { id: 'coral', name: 'Coral', a: '#d1502f', b: '#f28a63', c: '#8d2a12' },
    { id: 'yellow', name: 'Yellow', a: '#dda01f', b: '#f7c94f', c: '#8a5c08' },
    { id: 'orange', name: 'Orange', a: '#d06a15', b: '#f09a3f', c: '#8a3c05' },
    { id: 'pink', name: 'Pink', a: '#c94a76', b: '#f08aac', c: '#8f2b52' },
    { id: 'plum', name: 'Plum', a: '#7d3255', b: '#b0628a', c: '#4c172e' },
    { id: 'lavender', name: 'Lavender', a: '#7a68ab', b: '#a89bd0', c: '#4e4079' },
    { id: 'blue', name: 'Blue', a: '#4c6cb2', b: '#849fd8', c: '#2f4676' },
    { id: 'white', name: 'White', a: '#efe9da', b: '#faf6ec', c: '#c6bba3' },
    { id: 'green', name: 'Green', a: '#6b8a55', b: '#98b47f', c: '#43602f' },
];

export const colourById = (id: string): Colour => COLOURS.find((c) => c.id === id) ?? COLOURS[0];

export type FlowerType = {
    id: string;
    name: string;
    /** visual radius in stage units at scale 1 */
    rad: number;
    /** colours offered for this type */
    colours: string[];
};

export const FLOWER_TYPES: FlowerType[] = [
    { id: 'rose', name: 'Garden rose', rad: 26, colours: ['red', 'blush', 'ivory', 'coral', 'pink', 'plum', 'yellow', 'lavender'] },
    { id: 'peony', name: 'Peony', rad: 27, colours: ['blush', 'pink', 'ivory', 'coral', 'plum', 'red'] },
    { id: 'tulip', name: 'Tulip', rad: 22, colours: ['red', 'coral', 'yellow', 'ivory', 'pink', 'orange', 'plum'] },
    { id: 'ranunculus', name: 'Ranunculus', rad: 22, colours: ['blush', 'ivory', 'coral', 'yellow', 'pink', 'red'] },
    { id: 'sunflower', name: 'Sunflower', rad: 27, colours: ['yellow', 'orange'] },
    { id: 'daisy', name: 'Daisy', rad: 22, colours: ['white', 'ivory', 'blush', 'yellow'] },
    { id: 'hydrangea', name: 'Hydrangea', rad: 25, colours: ['blue', 'lavender', 'blush', 'ivory', 'green'] },
    { id: 'carnation', name: 'Carnation', rad: 21, colours: ['pink', 'red', 'ivory', 'coral', 'plum'] },
];

export type FoliageType = { id: string; name: string; rad: number };

// Only greens we have a real photograph of: a soft-leaved eucalyptus, a dark
// ruscus and a fine fern. Anything without a photograph would sit in the bunch as
// drawn art next to real flowers, which reads as pasted on.
export const FOLIAGE_TYPES: FoliageType[] = [
    { id: 'eucalyptus', name: 'Eucalyptus', rad: 26 },
    { id: 'ruscus', name: 'Ruscus', rad: 26 },
    { id: 'fern', name: 'Fern', rad: 27 },
];

/** Greens that are no longer offered, kept so links made earlier still open. */
export const LEGACY_FOLIAGE = ['palm', 'gypsophila'];

export const flowerById = (id: string): FlowerType => FLOWER_TYPES.find((f) => f.id === id) ?? FLOWER_TYPES[0];
export const foliageById = (id: string): FoliageType => FOLIAGE_TYPES.find((f) => f.id === id) ?? FOLIAGE_TYPES[0];
export const isFoliage = (id: string): boolean =>
    FOLIAGE_TYPES.some((f) => f.id === id) || LEGACY_FOLIAGE.includes(id);

export type Vessel = { id: string; name: string; kind: 'wrap' | 'vase'; a: string; b: string; c: string; edge: string };

export const VESSELS: Vessel[] = [
    { id: 'kraft', name: 'Kraft wrap', kind: 'wrap', a: '#d9b98c', b: '#e8cfae', c: '#a98254', edge: '#8f6a3f' },
    { id: 'ivory', name: 'Ivory wrap', kind: 'wrap', a: '#efe3cd', b: '#fbf4e6', c: '#c8b594', edge: '#a89272' },
    { id: 'blush', name: 'Blush wrap', kind: 'wrap', a: '#e9c3c0', b: '#f8dedb', c: '#c0928f', edge: '#a27673' },
    { id: 'slate', name: 'Slate wrap', kind: 'wrap', a: '#9aa3ab', b: '#b9c1c8', c: '#6e777f', edge: '#565e65' },
    { id: 'flint', name: 'Flint vase', kind: 'vase', a: '#cfd2cf', b: '#eceeea', c: '#8f938f', edge: '#6c706c' },
    { id: 'rosewood', name: 'Rosewood vase', kind: 'vase', a: '#8d5b52', b: '#b9857a', c: '#5c352f', edge: '#472622' },
];

export const vesselById = (id: string): Vessel => VESSELS.find((v) => v.id === id) ?? VESSELS[0];

export type RibbonSpec = { id: string; name: string; a: string; b: string; c: string };

export const RIBBONS: RibbonSpec[] = [
    { id: 'ruby', name: 'Ruby', a: '#a83244', b: '#cf5c6c', c: '#6f1626' },
    { id: 'ivory', name: 'Ivory', a: '#e9dcc3', b: '#f8f0e0', c: '#bda57e' },
    { id: 'gold', name: 'Gold', a: '#bd9a45', b: '#e6c675', c: '#8a6d24' },
    { id: 'sage', name: 'Sage', a: '#82997d', b: '#a9bf9f', c: '#5b7057' },
    { id: 'navy', name: 'Navy', a: '#2f3e5c', b: '#4f638a', c: '#1b2538' },
    { id: 'plum', name: 'Plum', a: '#7d3255', b: '#b0628a', c: '#4c172e' },
];

export const ribbonById = (id: string): RibbonSpec => RIBBONS.find((r) => r.id === id) ?? RIBBONS[0];

/** An item on the stage. Flowers carry a line; greenery does not. */
export type Item = {
    /** flower type id, or foliage id */
    f: string;
    colour: string;
    x: number;
    y: number;
    /** degrees */
    r: number;
    /** scale, 1 = the type's natural size */
    s: number;
    /** the line the sender writes on this bloom */
    line?: string;
};

export type Composition = {
    vessel: string;
    ribbon: string;
    items: Item[];
};

export const EMPTY_COMPOSITION: Composition = { vessel: 'kraft', ribbon: 'ruby', items: [] };

/** Where a new flower lands, walking a spiral so additions do not stack on one spot. */
export function nextSpot(items: Item[]): { x: number; y: number; r: number; s: number } {
    const blooms = items.filter((i) => !isFoliage(i.f)).length;
    const ring = Math.floor(blooms / 4);
    const index = blooms % 4;
    const radius = 22 + ring * 26;
    const angle = -Math.PI / 2 + (index * Math.PI) / 2 + ring * 0.55;
    return {
        x: Math.round(STAGE.bindX + Math.cos(angle) * radius * 1.3),
        y: Math.round(156 + Math.sin(angle) * radius * 0.95),
        r: Math.round(-12 + ((blooms * 37) % 25)),
        s: 1.12,
    };
}

/** A bouquet that shows the product on first load: mixed blooms, greenery grown out of the bunch. */
export const SHOWCASE: Composition = {
    vessel: 'kraft',
    ribbon: 'ruby',
    items: [
        // greenery: every sprig is rooted at the tie, its base tucked inside the bunch,
        // so the frond comes up from inside the paper and its tip sweeps past the edge.
        // The left carries the mass; the right is shorter, lower and thinner. Nothing
        // is mirrored, and the three lengths are all different.
        { f: 'ruscus', colour: 'green', x: 124, y: 262, r: -24, s: 2.15 },
        { f: 'fern', colour: 'green', x: 146, y: 258, r: -16, s: 1.7 },
        { f: 'eucalyptus', colour: 'green', x: 108, y: 254, r: -66, s: 1.15 },
        { f: 'ruscus', colour: 'green', x: 138, y: 272, r: -66, s: 0.85 },
        { f: 'ruscus', colour: 'green', x: 208, y: 252, r: 30, s: 1.2 },
        { f: 'eucalyptus', colour: 'green', x: 202, y: 248, r: 46, s: 0.98 },
        { f: 'ruscus', colour: 'green', x: 216, y: 272, r: 72, s: 0.9 },
        // the bunch: back row small, front row large and hanging over the paper lip
        { f: 'rose', colour: 'ivory', x: 118, y: 98, r: -8, s: 0.98 },
        { f: 'hydrangea', colour: 'white', x: 160, y: 92, r: 4, s: 0.94 },
        { f: 'rose', colour: 'blush', x: 202, y: 98, r: 8, s: 0.98 },
        { f: 'rose', colour: 'red', x: 90, y: 140, r: -16, s: 1.12 },
        { f: 'rose', colour: 'pink', x: 130, y: 136, r: 6, s: 1.1 },
        { f: 'ranunculus', colour: 'ivory', x: 172, y: 138, r: -6, s: 1.02 },
        { f: 'carnation', colour: 'red', x: 214, y: 142, r: 12, s: 1.08 },
        { f: 'ranunculus', colour: 'pink', x: 108, y: 184, r: -12, s: 1.12 },
        { f: 'rose', colour: 'coral', x: 152, y: 184, r: 2, s: 1.2 },
        { f: 'tulip', colour: 'red', x: 196, y: 184, r: 10, s: 1.1 },
        { f: 'ranunculus', colour: 'ivory', x: 130, y: 214, r: -6, s: 1.05 },
        { f: 'carnation', colour: 'red', x: 180, y: 214, r: 7, s: 1.02 },
        // front layer: two tips that push through the flowers, so the greenery is inside the bunch
        { f: 'fern', colour: 'green', x: 158, y: 196, r: -10, s: 0.95 },
        { f: 'eucalyptus', colour: 'green', x: 186, y: 208, r: 34, s: 0.7 },
    ],
};
