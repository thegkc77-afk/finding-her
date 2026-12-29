import type { Stem } from '../lib/payload';

export type Occasion = {
    id: string;
    label: string;
    note: string;
    icon: string;
    paper: string;
    ribbon: string;
    stems: Stem[];
    /** a note the builder starts with, when the occasion deserves one */
    msg?: string;
};

const stems = (rows: [string, number, number, number, number][]): Stem[] =>
    rows.map(([f, x, y, r, s]) => ({ f, x, y, r, s }));

export const OCCASIONS: Occasion[] = [
    {
        id: 'newyear',
        label: 'New Year',
        note: 'For the year turning over, and the person you want beside you in it',
        icon: 'gardenia',
        paper: 'ivory',
        ribbon: 'gold',
        msg: 'The year is turning, and the first thing I wanted it to say was your name.\n\nHappy New Year.',
        stems: stems([
            ['wheat', 92, 150, -30, 1.15],
            ['olive', 208, 148, 30, 1.12],
            ['eucalyptus', 150, 158, 0, 1.08],
            ['gardenia', 118, 116, -12, 1.08],
            ['lily', 182, 114, 12, 1.06],
            ['dahlia', 150, 94, 0, 1.1],
            ['babysbreath', 124, 68, -6, 1],
            ['babysbreath', 178, 66, 6, 1],
        ]),
    },
    {
        id: 'valentines',
        label: "Valentine's",
        note: 'For the one day of the year that is only about her',
        icon: 'rose',
        paper: 'blush',
        ribbon: 'ruby',
        stems: stems([
            ['ruscus', 96, 150, -34, 1.1],
            ['eucalyptus', 204, 148, 34, 1.1],
            ['lavender', 122, 116, -14, 1],
            ['peony', 182, 112, 14, 1.05],
            ['rose', 150, 96, 0, 1.15],
            ['camellia', 150, 140, 4, 0.9],
        ]),
    },
    {
        id: 'birthday',
        label: 'Birthday',
        note: 'For the birthday that should arrive with something bright',
        icon: 'sunflower',
        paper: 'honey',
        ribbon: 'gold',
        stems: stems([
            ['palm', 92, 152, -38, 1.1],
            ['fern', 206, 150, 36, 1.1],
            ['marigold', 118, 118, -12, 1],
            ['cosmos', 182, 116, 12, 1],
            ['sunflower', 150, 98, 0, 1.15],
            ['daisy', 150, 142, 0, 0.95],
        ]),
    },
    {
        id: 'missing-you',
        label: 'Missing you',
        note: 'For the days you miss someone in the middle of nothing',
        icon: 'sakura',
        paper: 'rosewater',
        ribbon: 'blush',
        stems: stems([
            ['ivy', 98, 148, -32, 1.1],
            ['silver', 202, 146, 32, 1.1],
            ['sakura', 120, 116, -14, 1.05],
            ['camellia', 180, 114, 14, 1.05],
            ['gardenia', 150, 98, 0, 1.1],
            ['babysbreath', 150, 142, 0, 0.95],
        ]),
    },
    {
        id: 'apology',
        label: 'Sorry',
        note: 'For the apology that does not need a speech',
        icon: 'anemone',
        paper: 'cream',
        ribbon: 'ruby',
        stems: stems([
            ['ruscus', 100, 150, -30, 1.1],
            ['eucalyptus', 200, 148, 30, 1.1],
            ['anemone', 124, 114, -12, 1],
            ['rose', 178, 110, 12, 1.05],
            ['iris', 150, 96, 0, 1.1],
        ]),
    },
    {
        id: 'thank-you',
        label: 'Thank you',
        note: 'For the thank you that is too big for a text',
        icon: 'hydrangea',
        paper: 'sage',
        ribbon: 'sage',
        stems: stems([
            ['olive', 96, 150, -34, 1.15],
            ['ruscus', 204, 148, 34, 1.15],
            ['hydrangea', 118, 116, -14, 1.05],
            ['camellia', 182, 114, 14, 1.05],
            ['gardenia', 150, 98, 0, 1.1],
        ]),
    },
    {
        id: 'congrats',
        label: 'Congratulations',
        note: 'For the news you want to open together',
        icon: 'dahlia',
        paper: 'ivory',
        ribbon: 'gold',
        stems: stems([
            ['palm', 94, 152, -36, 1.15],
            ['ivy', 206, 150, 36, 1.15],
            ['dahlia', 120, 116, -14, 1.05],
            ['cosmos', 182, 112, 14, 1.05],
            ['daisy', 150, 98, 0, 1.1],
            ['wheat', 150, 144, 0, 0.95],
        ]),
    },
    {
        id: 'get-well',
        label: 'Get well soon',
        note: 'For the week that has been too much',
        icon: 'gardenia',
        paper: 'ivory',
        ribbon: 'champagne',
        stems: stems([
            ['eucalyptus', 100, 150, -30, 1.1],
            ['babysbreath', 200, 148, 30, 1.1],
            ['gardenia', 122, 114, -12, 1.05],
            ['lily', 180, 112, 12, 1.05],
            ['camellia', 150, 96, 0, 1.1],
        ]),
    },
    {
        id: 'upset',
        label: "She's upset",
        note: 'For when she is upset and words are hard to find',
        icon: 'rose',
        paper: 'rosewater',
        ribbon: 'blush',
        stems: stems([
            ['ruscus', 96, 150, -34, 1.1],
            ['eucalyptus', 204, 148, 34, 1.1],
            ['ranunculus', 118, 118, -14, 1],
            ['camellia', 184, 112, 14, 1.05],
            ['rose', 150, 96, 0, 1.1],
            ['peony', 150, 140, 4, 0.92],
        ]),
    },
    {
        id: 'anniversary',
        label: 'Anniversary',
        note: 'For every year you would choose again',
        icon: 'dahlia',
        paper: 'rosewater',
        ribbon: 'ruby',
        stems: stems([
            ['ruscus', 96, 150, -34, 1.1],
            ['eucalyptus', 204, 148, 34, 1.1],
            ['dahlia', 118, 116, -12, 1.05],
            ['peony', 182, 112, 12, 1.05],
            ['rose', 150, 94, 0, 1.16],
            ['rose', 126, 138, -8, 0.86],
            ['rose', 174, 136, 8, 0.86],
        ]),
    },
    {
        id: 'proposal',
        label: 'Will you',
        note: 'For the promise that has a date on it',
        icon: 'gardenia',
        paper: 'ivory',
        ribbon: 'gold',
        msg: 'I have been carrying this question around for a while.\n\nThere is no one else I would rather ask.',
        stems: stems([
            ['babysbreath', 100, 148, -30, 1.1],
            ['babysbreath', 200, 146, 30, 1.1],
            ['camellia', 118, 116, -14, 1],
            ['gardenia', 182, 114, 14, 1],
            ['rose', 150, 92, 0, 1.2],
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
