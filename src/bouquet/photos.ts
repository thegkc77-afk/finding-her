// Photographic bloom layers.
//
// Every head and spray here is a real photograph, cut out of its background with
// a soft alpha edge, then placed as its own layer. Colour variants use a real
// photograph of that colour wherever one exists; where it does not, the layer is
// tinted through a luminance map so the photo keeps its light and shadow.
// Sources and licences are recorded in CREDITS.md.

import roseIvory from '../photos/blooms/rose-ivory.webp';
import roseWhite from '../photos/blooms/rose-white.webp';
import roseBlush from '../photos/blooms/rose-blush.webp';
import rosePink from '../photos/blooms/rose-pink.webp';
import roseRed from '../photos/blooms/rose-red.webp';
import roseCoral from '../photos/blooms/rose-coral.webp';
import tulipRed from '../photos/blooms/tulip-red.webp';
import tulipWhite from '../photos/blooms/tulip-white.webp';
import tulipYellow from '../photos/blooms/tulip-yellow.webp';
import ranCream from '../photos/blooms/ranunculus-cream.webp';
import ranPink from '../photos/blooms/ranunculus-pink.webp';
import peonyPink from '../photos/blooms/peony-pink.webp';
import carnRed from '../photos/blooms/carnation-red.webp';
import carnWhite from '../photos/blooms/carnation-white.webp';
import hydWhite from '../photos/blooms/hydrangea-white.webp';
import daisyWhite from '../photos/blooms/daisy-white.webp';
import daisyPink from '../photos/blooms/daisy-pink.webp';
import sunYellow from '../photos/blooms/sunflower-yellow.webp';
import eucalyptus from '../photos/blooms/eucalyptus.webp';
import ruscus from '../photos/blooms/ruscus.webp';
import fern from '../photos/blooms/fern.webp';
import gypsophila from '../photos/blooms/gypsophila.webp';

/** One cut-out: the file and its width / height, so the layer keeps its true shape. */
export type Shot = { src: string; a: number };
const shot = (src: string, a: number): Shot => ({ src, a });

/** A bloom's photographs: a default, plus any colours shot for real. */
export type BloomPhotos = { default: Shot; real: Record<string, Shot> };

export const BLOOM_PHOTOS: Record<string, BloomPhotos> = {
    rose: {
        default: shot(roseIvory, 0.954),
        real: {
            ivory: shot(roseIvory, 0.954),
            white: shot(roseWhite, 0.907),
            blush: shot(roseBlush, 0.94),
            pink: shot(rosePink, 0.998),
            red: shot(roseRed, 1.145),
            coral: shot(roseCoral, 1.407),
        },
    },
    peony: { default: shot(peonyPink, 0.916), real: { pink: shot(peonyPink, 0.916) } },
    tulip: {
        default: shot(tulipRed, 0.65),
        real: { red: shot(tulipRed, 0.65), white: shot(tulipWhite, 0.548), yellow: shot(tulipYellow, 0.512) },
    },
    ranunculus: {
        default: shot(ranCream, 1.059),
        real: { ivory: shot(ranCream, 1.059), pink: shot(ranPink, 1.109) },
    },
    sunflower: { default: shot(sunYellow, 1.029), real: { yellow: shot(sunYellow, 1.029) } },
    daisy: { default: shot(daisyWhite, 0.982), real: { white: shot(daisyWhite, 0.982), blush: shot(daisyPink, 1.074) } },
    hydrangea: { default: shot(hydWhite, 0.759), real: { white: shot(hydWhite, 0.759) } },
    carnation: { default: shot(carnRed, 1.033), real: { red: shot(carnRed, 1.033), white: shot(carnWhite, 0.725) } },
};

export const SPRAY_PHOTOS: Record<string, Shot> = {
    eucalyptus: shot(eucalyptus, 0.82),
    ruscus: shot(ruscus, 1.83),
    fern: shot(fern, 1.682),
    gypsophila: shot(gypsophila, 1.605),
};

/** The layer to draw for a type in a colour, and whether it needs a tint. */
export function bloomLayer(type: string, colour: string): { shot: Shot; tinted: boolean } | null {
    const set = BLOOM_PHOTOS[type];
    if (!set) return null;
    const real = set.real[colour];
    return { shot: real ?? set.default, tinted: !real };
}
