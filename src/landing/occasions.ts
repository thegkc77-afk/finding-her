import type { Stem } from '../lib/payload';

export type Occasion = {
    id: string;
    label: string;
    note: string;
    icon: string;
    /** the vessel the bouquet starts in */
    vessel: string;
    ribbon: string;
    stems: Stem[];
    /** a note the builder starts with, when the occasion deserves one */
    msg?: string;
};

type Row = [string, string, number, number, number, number];
/** [item, colour, x, y, rotation, scale] */
const stems = (rows: Row[]): Stem[] =>
    rows.map(([f, colour, x, y, r, s]) => ({ f, colour, x, y, r, s }));

export const OCCASIONS: Occasion[] = [
    {
        id: 'newyear',
        label: 'New Year',
        note: 'For the year turning over, and the person you want beside you in it',
        icon: 'gardenia',
        vessel: 'ivory',
        ribbon: 'gold',
        msg: 'The year is turning, and the first thing I wanted it to say was your name.\n\nHappy New Year.',
                stems: stems([
                ['eucalyptus', 'green', 96, 176, -34, 1.06],
                ['ruscus', 'green', 224, 172, 34, 1.06],
                ['rose', 'ivory', 118, 150, -10, 1.02],
                ['peony', 'ivory', 202, 146, 12, 1.0],
                ['rose', 'ivory', 160, 178, 2, 0.96],
                ['hydrangea', 'lavender', 128, 104, -8, 0.9],
                ['ranunculus', 'ivory', 198, 102, 10, 0.92],
                ['gypsophila', 'white', 160, 68, 0, 0.94],
        ]),
    },
    {
        id: 'valentines',
        label: "Valentine's",
        note: 'For the one day of the year that is only about her',
        icon: 'rose',
        vessel: 'blush',
        ribbon: 'ruby',
                stems: stems([
                ['eucalyptus', 'green', 96, 174, -34, 1.06],
                ['ruscus', 'green', 224, 170, 34, 1.06],
                ['rose', 'red', 118, 150, -10, 1.04],
                ['peony', 'blush', 202, 146, 12, 1.02],
                ['rose', 'red', 160, 178, 2, 0.96],
                ['ranunculus', 'coral', 128, 104, -8, 0.92],
                ['carnation', 'ivory', 198, 102, 10, 0.9],
                ['gypsophila', 'white', 160, 70, 0, 0.92],
        ]),
    },
    {
        id: 'birthday',
        label: 'Birthday',
        note: 'For the birthday that should arrive with something bright',
        icon: 'sunflower',
        vessel: 'honey',
        ribbon: 'gold',
                stems: stems([
                ['palm', 'green', 92, 176, -38, 1.08],
                ['fern', 'green', 226, 172, 36, 1.08],
                ['sunflower', 'yellow', 118, 152, -12, 1.02],
                ['daisy', 'white', 200, 148, 12, 0.98],
                ['sunflower', 'orange', 160, 180, 2, 0.98],
                ['carnation', 'coral', 126, 106, -8, 0.92],
                ['ranunculus', 'yellow', 196, 104, 10, 0.92],
        ]),
    },
    {
        id: 'missing-you',
        label: 'Missing you',
        note: 'For the days you miss someone in the middle of nothing',
        icon: 'sakura',
        vessel: 'rosewater',
        ribbon: 'blush',
                stems: stems([
                ['eucalyptus', 'green', 98, 174, -32, 1.06],
                ['fern', 'green', 222, 170, 32, 1.06],
                ['rose', 'blush', 120, 150, -14, 1.02],
                ['peony', 'pink', 200, 146, 14, 1.0],
                ['hydrangea', 'lavender', 160, 178, 2, 0.94],
                ['gypsophila', 'white', 160, 72, 0, 0.94],
        ]),
    },
    {
        id: 'apology',
        label: 'Sorry',
        note: 'For the apology that does not need a speech',
        icon: 'anemone',
        vessel: 'cream',
        ribbon: 'ruby',
                stems: stems([
                ['ruscus', 'green', 100, 174, -30, 1.06],
                ['eucalyptus', 'green', 220, 170, 30, 1.06],
                ['rose', 'ivory', 124, 148, -12, 1.04],
                ['peony', 'blush', 196, 144, 12, 1.0],
                ['ranunculus', 'ivory', 160, 176, 2, 0.94],
                ['carnation', 'blush', 160, 74, 0, 0.92],
        ]),
    },
    {
        id: 'thank-you',
        label: 'Thank you',
        note: 'For the thank you that is too big for a text',
        icon: 'hydrangea',
        vessel: 'sage',
        ribbon: 'sage',
                stems: stems([
                ['eucalyptus', 'green', 96, 174, -34, 1.06],
                ['ruscus', 'green', 224, 170, 34, 1.06],
                ['hydrangea', 'blue', 120, 148, -14, 1.0],
                ['rose', 'ivory', 200, 144, 14, 1.0],
                ['carnation', 'ivory', 160, 176, 2, 0.94],
                ['gypsophila', 'white', 160, 72, 0, 0.94],
        ]),
    },
    {
        id: 'congrats',
        label: 'Congratulations',
        note: 'For the news you want to open together',
        icon: 'dahlia',
        vessel: 'ivory',
        ribbon: 'gold',
                stems: stems([
                ['palm', 'green', 94, 176, -36, 1.08],
                ['fern', 'green', 226, 172, 36, 1.08],
                ['sunflower', 'yellow', 122, 150, -14, 1.0],
                ['daisy', 'white', 198, 146, 14, 0.98],
                ['ranunculus', 'orange', 160, 178, 2, 0.94],
                ['carnation', 'coral', 160, 72, 0, 0.92],
        ]),
    },
    {
        id: 'get-well',
        label: 'Get well soon',
        note: 'For the week that has been too much',
        icon: 'gardenia',
        vessel: 'ivory',
        ribbon: 'champagne',
                stems: stems([
                ['eucalyptus', 'green', 100, 174, -30, 1.06],
                ['gypsophila', 'white', 220, 170, 30, 1.06],
                ['rose', 'ivory', 124, 148, -12, 1.02],
                ['hydrangea', 'ivory', 196, 144, 12, 1.0],
                ['carnation', 'ivory', 160, 176, 2, 0.94],
                ['tulip', 'ivory', 160, 74, 0, 0.92],
        ]),
    },
    {
        id: 'upset',
        label: "She's upset",
        note: 'For when she is upset and words are hard to find',
        icon: 'rose',
        vessel: 'rosewater',
        ribbon: 'blush',
                stems: stems([
                ['ruscus', 'green', 96, 174, -34, 1.06],
                ['eucalyptus', 'green', 224, 170, 34, 1.06],
                ['rose', 'blush', 120, 148, -14, 1.02],
                ['peony', 'ivory', 200, 144, 14, 1.0],
                ['rose', 'blush', 160, 176, 2, 0.96],
                ['carnation', 'blush', 160, 74, 0, 0.92],
        ]),
    },
    {
        id: 'anniversary',
        label: 'Anniversary',
        note: 'For every year you would choose again',
        icon: 'dahlia',
        vessel: 'rosewater',
        ribbon: 'ruby',
                stems: stems([
                ['ruscus', 'green', 96, 174, -34, 1.06],
                ['eucalyptus', 'green', 224, 170, 34, 1.06],
                ['rose', 'red', 120, 148, -12, 1.04],
                ['peony', 'pink', 200, 144, 12, 1.0],
                ['rose', 'red', 160, 176, 2, 0.98],
                ['ranunculus', 'blush', 160, 72, 0, 0.92],
        ]),
    },
    {
        id: 'proposal',
        label: 'Will you',
        note: 'For the promise that has a date on it',
        icon: 'gardenia',
        vessel: 'ivory',
        ribbon: 'gold',
        msg: 'I have been carrying this question around for a while.\n\nThere is no one else I would rather ask.',
                stems: stems([
                ['gypsophila', 'white', 100, 172, -30, 1.06],
                ['gypsophila', 'white', 220, 168, 30, 1.06],
                ['rose', 'ivory', 122, 148, -14, 1.02],
                ['peony', 'ivory', 198, 144, 14, 1.0],
                ['rose', 'ivory', 160, 174, 2, 1.02],
                ['tulip', 'blush', 160, 72, 0, 0.92],
        ]),
    },
];

export function occasionById(id: string | null | undefined): Occasion | undefined {
    if (!id) return undefined;
    return OCCASIONS.find((occasion) => occasion.id === id);
}

/** The occasion in the address, if the link into the builder carried one. */
export function occasionFromHash(): Occasion | undefined {
    if (typeof window === 'undefined' || !window.location) return undefined;
    const match = /[?&]o=([a-z-]+)/.exec(window.location.hash || '');
    return match ? occasionById(match[1]) : undefined;
}
