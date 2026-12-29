import { encode } from '../lib/payload';
import type { Bouquet, Stem } from '../lib/payload';

export type Sample = {
    id: string;
    for: string;
    tag: string;
    blurb: string;
    bouquet: Bouquet;
};

const stems = (rows: [string, number, number, number, number][]): Stem[] =>
    rows.map(([f, x, y, r, s]) => ({ f, x, y, r, s }));

const bouquet = (parts: Partial<Bouquet>): Bouquet => ({
    v: 1,
    to: '',
    from: '',
    msg: '',
    paper: 'cream',
    ribbon: 'ruby',
    stems: [],
    cap: '',
    photo: '',
    ...parts,
});

export const SAMPLES: Sample[] = [
    {
        id: 'sorry',
        for: 'Saniya',
        tag: 'The one you send after a fight',
        blurb: 'Red roses, cream paper, a note that says the small true thing.',
        bouquet: bouquet({
            arr: 'sorry',
            to: 'Saniya',
            from: 'Aarav',
            paper: 'cream',
            ribbon: 'ruby',
            msg: "I was wrong about the small thing and I'm sorry about the big one.\n\nChai at the usual place tomorrow? I'll be there early, with the good biscuits.",
            stems: stems([
                ['palm', 82, 142, -40, 1.2],
                ['ruscus', 218, 140, 38, 1.2],
                ['fern', 150, 158, 0, 1.1],
                ['rose', 106, 112, -12, 1.1],
                ['peony', 194, 110, 12, 1.05],
                ['rose', 150, 92, 0, 1.15],
                ['tulip', 122, 66, -10, 1.02],
                ['daisy', 180, 64, 10, 1],
                ['lavender', 150, 44, 2, 1],
            ]),
        }),
    },
    {
        id: 'monday',
        for: 'Kiran',
        tag: 'The good morning one',
        blurb: 'Sunflowers and daisies in kraft paper. For a Monday that needs it.',
        bouquet: bouquet({
            to: 'Kiran',
            from: 'Gautam',
            paper: 'kraft',
            ribbon: 'gold',
            msg: 'Found these on the way to work and thought of your laugh.\n\nGood morning. That is all.',
            stems: stems([
                ['olive', 88, 146, -32, 1.2],
                ['wheat', 212, 144, 32, 1.15],
                ['eucalyptus', 150, 160, 0, 1.1],
                ['sunflower', 112, 116, -14, 1.1],
                ['marigold', 196, 118, 14, 1.05],
                ['sunflower', 152, 92, 0, 1.15],
                ['daisy', 120, 68, -8, 1.02],
                ['cosmos', 184, 66, 10, 1],
                ['babysbreath', 150, 50, 0, 1],
            ]),
        }),
    },
    {
        id: 'justbecause',
        for: 'Maurya',
        tag: "The Valentine's one",
        blurb: 'Lavender, hydrangea and a line about nothing in particular.',
        bouquet: bouquet({
            arr: 'birthday',
            to: 'Maurya',
            from: 'Kabir',
            paper: 'lilac',
            ribbon: 'ivory',
            msg: 'No occasion. I just wanted you to have something that opens.\n\nKeep it in your chats, it does not need water.',
            stems: stems([
                ['palm', 80, 140, -44, 1.2],
                ['ivy', 220, 142, 40, 1.2],
                ['eucalyptus', 150, 156, 0, 1.15],
                ['hydrangea', 108, 116, -12, 1.08],
                ['sakura', 194, 114, 12, 1.05],
                ['camellia', 150, 96, 0, 1.1],
                ['lavender', 122, 70, -6, 1.02],
                ['lavender', 178, 68, 6, 1.02],
                ['babysbreath', 150, 52, 0, 1],
            ]),
        }),
    },
    {
        id: 'newyear',
        for: 'Saniya',
        tag: 'The New Year one',
        blurb: 'Ivory wrap, gold ribbon, and a note about the year turning.',
        bouquet: bouquet({
            arr: 'newyear',
            to: 'Saniya',
            from: 'Aarav',
            paper: 'ivory',
            ribbon: 'gold',
            occ: 'newyear',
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
        }),
    },
];

export const sampleHref = (sample: Sample): string => `/g/${encode(sample.bouquet)}`;
