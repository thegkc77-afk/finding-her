import { encode } from '../lib/payload';
import type { Bouquet, Stem } from '../lib/payload';

export type Sample = {
    id: string;
    for: string;
    tag: string;
    blurb: string;
    bouquet: Bouquet;
};

type Row = [string, string, number, number, number, number, string?];

/** [flower, colour, x, y, rotation, scale, line] */
const stems = (rows: Row[]): Stem[] =>
    rows.map(([f, colour, x, y, r, s, line]) => ({ f, colour, x, y, r, s, line }));

const bouquet = (parts: Partial<Bouquet>): Bouquet => ({
    v: 1,
    to: '',
    from: '',
    msg: '',
    vessel: 'kraft',
    ribbon: 'ruby',
    stems: [],
    cap: '',
    photo: '',
    ...parts,
});

export const SAMPLES: Sample[] = [
    {
        id: 'sorry',
        for: 'Gautam',
        tag: 'The one you send after a fight',
        blurb: 'Cream roses and blush peonies, with a line that says the small true thing.',
        bouquet: bouquet({
            to: 'Gautam',
            from: 'Aarav',
            vessel: 'ivory',
            ribbon: 'ruby',
            msg: "I was wrong about the small thing and I'm sorry about the big one.\n\nChai at the usual place tomorrow? I'll be there early, with the good biscuits.",
            stems: stems([
                ['eucalyptus', 'green', 92, 176, -34, 1.06],
                ['ruscus', 'green', 226, 172, 34, 1.06],
                ['rose', 'ivory', 116, 150, -12, 1.04, 'I was wrong about the small thing.'],
                ['peony', 'blush', 204, 146, 12, 1.02, 'And I am sorry about the big one.'],
                ['rose', 'blush', 160, 178, 4, 0.96],
                ['ranunculus', 'ivory', 124, 104, -8, 0.94],
                ['hydrangea', 'ivory', 202, 100, 10, 0.92],
                ['tulip', 'blush', 160, 66, 2, 1, 'Chai tomorrow? I will be early.'],
                ['gypsophila', 'white', 176, 122, 0, 0.96],
            ]),
        }),
    },
    {
        id: 'monday',
        for: 'Sunny',
        tag: 'The good morning one',
        blurb: 'Sunflowers and daisies in kraft paper. For a Monday that needs it.',
        bouquet: bouquet({
            to: 'Sunny',
            from: 'Gautam',
            vessel: 'kraft',
            ribbon: 'gold',
            msg: 'Found these on the way to work and thought of your laugh.\n\nGood morning. That is all.',
            stems: stems([
                ['palm', 'green', 88, 174, -40, 1.08],
                ['eucalyptus', 'green', 216, 172, 38, 1.06],
                ['sunflower', 'yellow', 118, 152, -12, 1.02, 'Found these on the way to work.'],
                ['daisy', 'white', 200, 148, 12, 0.98],
                ['sunflower', 'orange', 160, 178, 2, 0.98],
                ['carnation', 'ivory', 122, 108, -8, 0.92],
                ['daisy', 'white', 198, 104, 10, 0.94, 'Thought of your laugh.'],
                ['gypsophila', 'white', 160, 74, 0, 0.94],
            ]),
        }),
    },
    {
        id: 'justbecause',
        for: 'Farhan',
        tag: "The Valentine's one",
        blurb: 'Pink peonies and lavender, and a line about nothing in particular.',
        bouquet: bouquet({
            to: 'Farhan',
            from: 'Kabir',
            vessel: 'blush',
            ribbon: 'ivory',
            msg: 'No occasion. I just wanted you to have something that opens.\n\nKeep it in your chats, it does not need water.',
            stems: stems([
                ['eucalyptus', 'green', 94, 174, -34, 1.05],
                ['fern', 'green', 222, 170, 34, 1.05],
                ['peony', 'pink', 116, 150, -12, 1.04, 'No occasion.'],
                ['rose', 'blush', 202, 146, 12, 1.02],
                ['peony', 'ivory', 160, 176, 2, 0.98],
                ['hydrangea', 'lavender', 126, 104, -8, 0.92],
                ['ranunculus', 'pink', 200, 102, 10, 0.92, 'Something that opens.'],
                ['gypsophila', 'white', 160, 70, 0, 0.92],
            ]),
        }),
    },
    {
        id: 'newyear',
        for: 'Sultan',
        tag: 'The New Year one',
        blurb: 'Ivory and gold, and a note about the year turning.',
        bouquet: bouquet({
            to: 'Sultan',
            from: 'Aarav',
            vessel: 'ivory',
            ribbon: 'gold',
            occ: 'newyear',
            msg: 'The year is turning, and the first thing I wanted it to say was your name.\n\nHappy New Year.',
            stems: stems([
                ['eucalyptus', 'green', 96, 176, -34, 1.06],
                ['ruscus', 'green', 224, 172, 34, 1.06],
                ['rose', 'ivory', 118, 150, -10, 1.02, 'The year is turning.'],
                ['peony', 'ivory', 202, 146, 12, 1],
                ['rose', 'ivory', 160, 178, 2, 0.96],
                ['hydrangea', 'lavender', 128, 104, -8, 0.9],
                ['ranunculus', 'ivory', 198, 102, 10, 0.92],
                ['gypsophila', 'white', 160, 68, 0, 0.94, 'And it says your name.'],
            ]),
        }),
    },
];

export const sampleHref = (sample: Sample): string => `/g/${encode(sample.bouquet)}`;
