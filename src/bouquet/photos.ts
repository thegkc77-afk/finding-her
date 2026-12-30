// Painted bloom layers.
//
// Every head here is a real watercolour: a plate from Pierre-Joseph Redouté's
// "Choix des plus belles fleurs" (1827), cut from its paper and placed as its own
// layer with the stem and leaves the artist painted with it. One hand, one
// palette, one light, so the bunch reads as a painting rather than as a collage.
// Colour variants use a plate of that colour where one exists; where it does not,
// the layer is tinted through a luminance map so the brushwork keeps its light
// and shade. Sources and licences are recorded in CREDITS.md.

import roseRed from '../painted/rose-red.webp';
import rosePink from '../painted/rose-pink.webp';
import roseBlush from '../painted/rose-blush.webp';
import roseIvory from '../painted/rose-ivory.webp';
import roseYellow from '../painted/rose-yellow.webp';
import rosePlum from '../painted/rose-plum.webp';
import roseCoral from '../painted/rose-coral.webp';
import peonyPink from '../painted/peony-pink.webp';
import peonyIvory from '../painted/peony-ivory.webp';
import carnationCoral from '../painted/carnation-coral.webp';
import ranunculusOrange from '../painted/ranunculus-orange.webp';
import tulipPlum from '../painted/tulip-plum.webp';
import sunflowerYellow from '../painted/sunflower-yellow.webp';
import daisyWhite from '../painted/daisy-white.webp';
import hydrangeaWhite from '../painted/hydrangea-white.webp';
import berries from '../painted/berries.webp';
import figLeaf from '../painted/fig-leaf.webp';
import acacia from '../painted/acacia.webp';

/**
 * One cut-out.
 *
 * `a` is width / height. For a bloom the rest describe where its head sits inside
 * the cut-out, in fractions of the cut-out's height: `hx`, `hy` are the centre of
 * the head, `hw` is the head's width. The engine uses them to hold every head at
 * the same drawn scale and to hang the stem toward the knot.
 */
export type Shot = { src: string; a: number; hx?: number; hy?: number; hw?: number };

const shot = (src: string, a: number, hx?: number, hy?: number, hw?: number): Shot => ({ src, a, hx, hy, hw });

/** A bloom's plates: a default, plus any colours painted for real. */
export type BloomPhotos = { default: Shot; real: Record<string, Shot> };

export const BLOOM_PHOTOS: Record<string, BloomPhotos> = {
    rose: {
        default: shot(rosePink, 0.7666, 0.3599, 0.1495, 0.688),
        real: {
            pink: shot(rosePink, 0.7666, 0.3599, 0.1495, 0.688),
            red: shot(roseRed, 0.7101, 0.3636, 0.1694, 0.5072),
            blush: shot(roseBlush, 0.7251, 0.3025, 0.1493, 0.6061),
            ivory: shot(roseIvory, 0.8415, 0.5155, 0.1493, 0.6527),
            yellow: shot(roseYellow, 0.7724, 0.312, 0.1492, 0.4651),
            plum: shot(rosePlum, 0.7043, 0.3533, 0.1691, 0.7018),
            coral: shot(roseCoral, 0.7006, 0.4226, 0.149, 0.5589),
        },
    },
    peony: {
        default: shot(peonyPink, 0.738, 0.4254, 0.1694, 0.5821),
        real: {
            pink: shot(peonyPink, 0.738, 0.4254, 0.1694, 0.5821),
            ivory: shot(peonyIvory, 0.7634, 0.3868, 0.1695, 0.7527),
        },
    },
    carnation: {
        default: shot(carnationCoral, 0.7071, 0.4141, 0.1695, 0.5858),
        real: { coral: shot(carnationCoral, 0.7071, 0.4141, 0.1695, 0.5858) },
    },
    ranunculus: {
        default: shot(ranunculusOrange, 0.7559, 0.3795, 0.1694, 0.7349),
        real: { orange: shot(ranunculusOrange, 0.7559, 0.3795, 0.1694, 0.7349) },
    },
    tulip: {
        default: shot(tulipPlum, 0.5798, 0.2207, 0.1996, 0.4423),
        real: { plum: shot(tulipPlum, 0.5798, 0.2207, 0.1996, 0.4423) },
    },
    sunflower: {
        default: shot(sunflowerYellow, 0.6975, 0.3228, 0.1992, 0.6467),
        real: { yellow: shot(sunflowerYellow, 0.6975, 0.3228, 0.1992, 0.6467) },
    },
    daisy: {
        default: shot(daisyWhite, 0.7039, 0.3479, 0.1794, 0.614),
        real: { white: shot(daisyWhite, 0.7039, 0.3479, 0.1794, 0.614) },
    },
    hydrangea: {
        default: shot(hydrangeaWhite, 0.7621, 0.4592, 0.1993, 0.5895),
        real: { white: shot(hydrangeaWhite, 0.7621, 0.4592, 0.1993, 0.5895) },
    },
};

// The three greenery slots keep their old ids so saved bouquets still open, but
// they are painted now: a dark berry sprig, a broad fig leaf and a fine acacia.
export const SPRAY_PHOTOS: Record<string, Shot> = {
    ruscus: shot(berries, 0.8594),
    eucalyptus: shot(figLeaf, 1.4267),
    fern: shot(acacia, 0.88),
};

/** The layer to draw for a type in a colour, and whether it needs a tint. */
export function bloomLayer(type: string, colour: string): { shot: Shot; tinted: boolean } | null {
    const set = BLOOM_PHOTOS[type];
    if (!set) return null;
    const real = set.real[colour];
    return { shot: real ?? set.default, tinted: !real };
}
