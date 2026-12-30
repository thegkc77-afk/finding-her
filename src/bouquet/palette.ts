// The catalogue the builder and the renderer share.
//
// A bouquet is a vessel, a ribbon, and an ordered stack of items. Each item is a
// flower head or a spray of greenery, with its own colour, position on the stage,
// rotation, scale and (for flowers) the line the sender writes on it.
//
// The stage is 320 x 420 units. Blooms live between y 30 and y 250, the vessel
// takes over below that.

export const STAGE = { w: 320, h: 420, bindX: 160, bindY: 268 };

export type Colour = { id: string; name: string; a: string; b: string; c: string };

/** One palette for every flower: base, light and deep. Gradients are built from these. */
export const COLOURS: Colour[] = [
    { id: 'red', name: 'Red', a: '#b32b40', b: '#ec7a86', c: '#6f1223' },
    { id: 'blush', name: 'Blush', a: '#e79aae', b: '#fbd2dc', c: '#bd6480' },
    { id: 'ivory', name: 'Ivory', a: '#f6eedd', b: '#fffdf7', c: '#d3c0a4' },
    { id: 'coral', name: 'Coral', a: '#e0654a', b: '#f6a184', c: '#a13722' },
    { id: 'yellow', name: 'Yellow', a: '#e6a92e', b: '#fbd377', c: '#9d6b0f' },
    { id: 'orange', name: 'Orange', a: '#dd7a26', b: '#f4ab5e', c: '#9c4a0e' },
    { id: 'pink', name: 'Pink', a: '#d9628a', b: '#f6a0bb', c: '#9f3a5d' },
    { id: 'plum', name: 'Plum', a: '#8e3f66', b: '#bd7195', c: '#5b213a' },
    { id: 'lavender', name: 'Lavender', a: '#8d7cba', b: '#b8abdd', c: '#5d4f8c' },
    { id: 'blue', name: 'Blue', a: '#5d7fc4', b: '#96b0e4', c: '#3c558b' },
    { id: 'white', name: 'White', a: '#faf7ef', b: '#ffffff', c: '#d9d1c0' },
    { id: 'green', name: 'Green', a: '#7f9c6a', b: '#a8c092', c: '#56743f' },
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

export const FOLIAGE_TYPES: FoliageType[] = [
    { id: 'eucalyptus', name: 'Eucalyptus', rad: 24 },
    { id: 'ruscus', name: 'Ruscus', rad: 24 },
    { id: 'fern', name: 'Fern', rad: 26 },
    { id: 'palm', name: 'Palm', rad: 26 },
    { id: 'gypsophila', name: "Baby's breath", rad: 20 },
];

export const flowerById = (id: string): FlowerType => FLOWER_TYPES.find((f) => f.id === id) ?? FLOWER_TYPES[0];
export const foliageById = (id: string): FoliageType => FOLIAGE_TYPES.find((f) => f.id === id) ?? FOLIAGE_TYPES[0];
export const isFoliage = (id: string): boolean => FOLIAGE_TYPES.some((f) => f.id === id);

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
    { id: 'ivory', name: 'Ivory', a: '#e8dbc2', b: '#fbf3e2', c: '#c2ae8c' },
    { id: 'gold', name: 'Gold', a: '#bd9a45', b: '#e6c675', c: '#8a6d24' },
    { id: 'sage', name: 'Sage', a: '#82997d', b: '#a9bf9f', c: '#5b7057' },
    { id: 'navy', name: 'Navy', a: '#2f3e5c', b: '#4f638a', c: '#1b2538' },
    { id: 'plum', name: 'Plum', a: '#5d3d55', b: '#8a5f7e', c: '#3b2336' },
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
        x: Math.round(STAGE.bindX + Math.cos(angle) * radius * 1.25),
        y: Math.round(190 + Math.sin(angle) * radius * 0.9 - ring * 6),
        r: Math.round(-12 + ((blooms * 37) % 25)),
        s: 1,
    };
}

/** A bouquet that shows the product on first load: mixed, seven blooms, believable. */
export const SHOWCASE: Composition = {
    vessel: 'kraft',
    ribbon: 'ruby',
    items: [
        { f: 'eucalyptus', colour: 'green', x: 96, y: 176, r: -34, s: 1.05 },
        { f: 'eucalyptus', colour: 'green', x: 226, y: 172, r: 34, s: 1.05 },
        { f: 'ruscus', colour: 'green', x: 128, y: 214, r: -16, s: 1 },
        { f: 'ruscus', colour: 'green', x: 196, y: 210, r: 16, s: 1 },
        { f: 'gypsophila', colour: 'white', x: 172, y: 108, r: 0, s: 1 },
        { f: 'rose', colour: 'red', x: 112, y: 148, r: -14, s: 1.05 },
        { f: 'peony', colour: 'blush', x: 208, y: 146, r: 12, s: 1 },
        { f: 'rose', colour: 'ivory', x: 160, y: 176, r: 6, s: 0.95 },
        { f: 'ranunculus', colour: 'coral', x: 122, y: 104, r: -8, s: 0.95 },
        { f: 'hydrangea', colour: 'lavender', x: 204, y: 100, r: 10, s: 0.92 },
        { f: 'tulip', colour: 'red', x: 160, y: 66, r: 2, s: 1 },
        { f: 'carnation', colour: 'ivory', x: 88, y: 116, r: -20, s: 0.9 },
    ],
};
