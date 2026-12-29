import type { Stem } from '../lib/payload';

export const STAGE = { w: 300, h: 300, bindX: 150, bindY: 252, paperTop: 168 };

export type FlowerSpec = {
    id: string;
    name: string;
    kind: 'flower' | 'foliage';
    a: string;
    b: string;
    c: string;
    /** visual radius, used for the soft highlight */
    rad: number;
};

export const FLOWERS: FlowerSpec[] = [
    { id: 'rose', name: 'Red rose', kind: 'flower', a: '#b73048', b: '#e27285', c: '#7d1d2f', rad: 27 },
    { id: 'peony', name: 'Peony', kind: 'flower', a: '#e28ea6', b: '#f7c4d2', c: '#c46a84', rad: 26 },
    { id: 'sunflower', name: 'Sunflower', kind: 'flower', a: '#e2a02c', b: '#f2c05a', c: '#6d4a2b', rad: 30 },
    { id: 'tulip', name: 'Tulip', kind: 'flower', a: '#d45c40', b: '#f09b78', c: '#a8432c', rad: 25 },
    { id: 'daisy', name: 'Daisy', kind: 'flower', a: '#fdfaf2', b: '#efe4d0', c: '#dda92f', rad: 26 },
    { id: 'ranunculus', name: 'Ranunculus', kind: 'flower', a: '#f4c9b4', b: '#fbe4d6', c: '#d79f7e', rad: 23 },
    { id: 'marigold', name: 'Marigold', kind: 'flower', a: '#e08a2b', b: '#f2ae4c', c: '#a75f18', rad: 20 },
    { id: 'lavender', name: 'Lavender', kind: 'flower', a: '#8d7cba', b: '#a99bd0', c: '#6d5e99', rad: 22 },
    { id: 'orchid', name: 'Orchid', kind: 'flower', a: '#c9a3c6', b: '#e0c3de', c: '#a97ea6', rad: 17 },
    { id: 'hydrangea', name: 'Hydrangea', kind: 'flower', a: '#a9b8dd', b: '#c8d3ea', c: '#7d8cb8', rad: 26 },
    { id: 'anemone', name: 'Anemone', kind: 'flower', a: '#fdfaf2', b: '#efe4d2', c: '#4a3a3a', rad: 26 },
    { id: 'carnation', name: 'Carnation', kind: 'flower', a: '#dd7f95', b: '#f5b4c2', c: '#b85a72', rad: 24 },
    { id: 'lily', name: 'Lily', kind: 'flower', a: '#fbeede', b: '#f6ddc2', c: '#c98f4a', rad: 28 },
    { id: 'iris', name: 'Iris', kind: 'flower', a: '#5f5a9e', b: '#8b85c9', c: '#443f78', rad: 25 },
    { id: 'dahlia', name: 'Dahlia', kind: 'flower', a: '#b93f5f', b: '#e07f96', c: '#8c2542', rad: 27 },
    { id: 'poppy', name: 'Poppy', kind: 'flower', a: '#d1402c', b: '#ef7358', c: '#33241f', rad: 27 },
    { id: 'camellia', name: 'Camellia', kind: 'flower', a: '#f3d3d8', b: '#fae6e9', c: '#d1a3ab', rad: 24 },
    { id: 'cosmos', name: 'Cosmos', kind: 'flower', a: '#f0b7c4', b: '#f7d3da', c: '#d99a2c', rad: 24 },
    { id: 'cornflower', name: 'Cornflower', kind: 'flower', a: '#6480c8', b: '#93a8e2', c: '#4a60a0', rad: 23 },
    { id: 'sakura', name: 'Cherry blossom', kind: 'flower', a: '#fbdde4', b: '#fdeef1', c: '#e2a0ae', rad: 22 },
    { id: 'gardenia', name: 'Gardenia', kind: 'flower', a: '#fffdf5', b: '#f5eddb', c: '#d8c9a8', rad: 24 },
];

export const FOLIAGE: FlowerSpec[] = [
    { id: 'fern', name: 'Fern', kind: 'foliage', a: '#6f8f6b', b: '#8aa886', c: '#4f6b4d', rad: 18 },
    { id: 'eucalyptus', name: 'Eucalyptus', kind: 'foliage', a: '#93a68d', b: '#adbda6', c: '#728468', rad: 16 },
    { id: 'silver', name: 'Silver leaves', kind: 'foliage', a: '#b7c2b4', b: '#cdd5ca', c: '#96a394', rad: 16 },
    { id: 'olive', name: 'Olive', kind: 'foliage', a: '#8a9a72', b: '#a3b18c', c: '#6a7a56', rad: 16 },
    { id: 'ruscus', name: 'Ruscus', kind: 'foliage', a: '#5c7d55', b: '#75956c', c: '#44603f', rad: 17 },
    { id: 'palm', name: 'Palm', kind: 'foliage', a: '#6f9060', b: '#88a878', c: '#52713f', rad: 19 },
    { id: 'ivy', name: 'Ivy', kind: 'foliage', a: '#5f7f52', b: '#7b9a6c', c: '#47603c', rad: 15 },
    { id: 'wheat', name: 'Dried wheat', kind: 'foliage', a: '#d9bd7e', b: '#e8d2a0', c: '#b8995c', rad: 14 },
    { id: 'babysbreath', name: "Baby's breath", kind: 'foliage', a: '#f7f4ea', b: '#ece7d8', c: '#c9c2ad', rad: 15 },
];

export const ALL: FlowerSpec[] = [...FLOWERS, ...FOLIAGE];

export const byId = (id: string): FlowerSpec => ALL.find((f) => f.id === id) ?? FLOWERS[0];

export type PaperSpec = { id: string; name: string; a: string; b: string; edge: string };
export const PAPERS: PaperSpec[] = [
    { id: 'cream', name: 'Cream', a: '#f1e2c6', b: '#e3d0ae', edge: '#c4a87e' },
    { id: 'blush', name: 'Blush', a: '#f4d9d6', b: '#e7bcbc', edge: '#cfa3a3' },
    { id: 'sage', name: 'Sage', a: '#d6dfcd', b: '#c1cdb7', edge: '#a4b39b' },
    { id: 'kraft', name: 'Kraft', a: '#dcc3a4', b: '#c9a982', edge: '#ad8b64' },
    { id: 'sky', name: 'Dusty blue', a: '#ccd8e2', b: '#b3c4d3', edge: '#93a6b7' },
    { id: 'lilac', name: 'Lilac', a: '#ded4e6', b: '#c8bad6', edge: '#a99ab9' },
    { id: 'ivory', name: 'Ivory', a: '#faf3e4', b: '#efe3cd', edge: '#d7c8ae' },
    { id: 'clay', name: 'Clay', a: '#e5c3ac', b: '#d3a88e', edge: '#b58a70' },
    { id: 'terracotta', name: 'Terracotta', a: '#e0b39a', b: '#cb9a80', edge: '#b07f66' },
    { id: 'plum', name: 'Plum', a: '#cbb6c6', b: '#b49cae', edge: '#97798c' },
    { id: 'moss', name: 'Moss', a: '#c3cbb0', b: '#adb795', edge: '#8b9878' },
    { id: 'slate', name: 'Slate', a: '#c3c9cd', b: '#aab2b8', edge: '#8d979e' },
    { id: 'honey', name: 'Honey', a: '#f0d69a', b: '#e0c179', edge: '#c2a35c' },
    { id: 'rosewater', name: 'Rosewater', a: '#f6e2e0', b: '#ecc9c6', edge: '#d3a7a4' },
];

export type RibbonSpec = { id: string; name: string; a: string; b: string };
export const RIBBONS: RibbonSpec[] = [
    { id: 'ruby', name: 'Ruby', a: '#a83244', b: '#c95162' },
    { id: 'blush', name: 'Blush', a: '#dfa3ad', b: '#eec2c9' },
    { id: 'ivory', name: 'Ivory', a: '#efe3cd', b: '#f8f0e2' },
    { id: 'gold', name: 'Gold', a: '#bd9a45', b: '#d8b968' },
    { id: 'sage', name: 'Sage', a: '#82997d', b: '#9fb198' },
    { id: 'cocoa', name: 'Cocoa', a: '#6a4a3c', b: '#8a6552' },
    { id: 'navy', name: 'Navy', a: '#2f3e5c', b: '#455878' },
    { id: 'plum', name: 'Plum', a: '#5d3d55', b: '#7a5470' },
    { id: 'terracotta', name: 'Terracotta', a: '#b56a4c', b: '#c9876a' },
    { id: 'olive', name: 'Olive', a: '#6f7a4e', b: '#87935f' },
    { id: 'silver', name: 'Silver', a: '#b9bcc0', b: '#d3d6d9' },
    { id: 'champagne', name: 'Champagne', a: '#dcc59a', b: '#eddab4' },
];

export const paperById = (id: string): PaperSpec => PAPERS.find((p) => p.id === id) ?? PAPERS[0];
export const ribbonById = (id: string): RibbonSpec => RIBBONS.find((r) => r.id === id) ?? RIBBONS[0];

export const STARTER: Stem[] = [
    { f: 'ruscus', x: 92, y: 152, r: -34, s: 1.15 },
    { f: 'eucalyptus', x: 208, y: 150, r: 34, s: 1.15 },
    { f: 'fern', x: 150, y: 158, r: 0, s: 1.1 },
    { f: 'hydrangea', x: 104, y: 120, r: -10, s: 1 },
    { f: 'peony', x: 196, y: 116, r: 12, s: 1 },
    { f: 'rose', x: 150, y: 96, r: 0, s: 1.1 },
    { f: 'anemone', x: 116, y: 70, r: -8, s: 0.98 },
    { f: 'daisy', x: 184, y: 66, r: 9, s: 0.96 },
    { f: 'lavender', x: 150, y: 44, r: 2, s: 1 },
    { f: 'babysbreath', x: 170, y: 84, r: 6, s: 0.9 },
];

/** A small bouquet for the landing page hero. */
export const HERO_STEMS: Stem[] = [
    { f: 'palm', x: 78, y: 140, r: -42, s: 1.25 },
    { f: 'ruscus', x: 222, y: 138, r: 40, s: 1.25 },
    { f: 'fern', x: 128, y: 160, r: -12, s: 1.15 },
    { f: 'eucalyptus', x: 176, y: 158, r: 14, s: 1.15 },
    { f: 'peony', x: 96, y: 108, r: -14, s: 1.1 },
    { f: 'rose', x: 150, y: 100, r: 0, s: 1.2 },
    { f: 'hydrangea', x: 204, y: 106, r: 16, s: 1.1 },
    { f: 'tulip', x: 120, y: 64, r: -10, s: 1.05 },
    { f: 'cosmos', x: 180, y: 60, r: 12, s: 1.05 },
    { f: 'lavender', x: 150, y: 40, r: 2, s: 1.05 },
    { f: 'babysbreath', x: 150, y: 130, r: 0, s: 1 },
];
