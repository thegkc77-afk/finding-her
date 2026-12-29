// Real photographed bouquets. The sender picks one and attaches lines to the
// blooms; the recipient opens the same photograph with the same hotspots, so
// what the sender taps is exactly what she taps.
import love from '../photos/arr/love.jpg';
import sorry from '../photos/arr/sorry.jpg';
import birthday from '../photos/arr/birthday.jpg';
import congrats from '../photos/arr/congrats.jpg';
import friend from '../photos/arr/friend.jpg';
import newyear from '../photos/arr/newyear.jpg';

export type Spot = { x: number; y: number };

export type Arrangement = {
    id: string;
    name: string;
    blurb: string;
    photo: string;
    /** three blooms, as fractions of the photograph */
    spots: Spot[];
};

export const ARRANGEMENTS: Arrangement[] = [
    {
        id: 'love',
        name: 'Deep red roses',
        blurb: 'The one for saying it plainly.',
        photo: love,
        spots: [
            { x: 0.3, y: 0.28 },
            { x: 0.64, y: 0.44 },
            { x: 0.4, y: 0.68 },
        ],
    },
    {
        id: 'sorry',
        name: 'Cream garden roses',
        blurb: 'For the apology that needs softness.',
        photo: sorry,
        spots: [
            { x: 0.32, y: 0.26 },
            { x: 0.66, y: 0.4 },
            { x: 0.44, y: 0.64 },
        ],
    },
    {
        id: 'birthday',
        name: 'Pink peonies',
        blurb: 'For the day that is only hers.',
        photo: birthday,
        spots: [
            { x: 0.26, y: 0.26 },
            { x: 0.6, y: 0.36 },
            { x: 0.44, y: 0.66 },
        ],
    },
    {
        id: 'congrats',
        name: 'White hydrangea',
        blurb: 'For the news worth celebrating.',
        photo: congrats,
        spots: [
            { x: 0.42, y: 0.34 },
            { x: 0.6, y: 0.5 },
            { x: 0.34, y: 0.56 },
        ],
    },
    {
        id: 'friend',
        name: 'Sunflowers in paper',
        blurb: 'For a friend who needs the sun.',
        photo: friend,
        spots: [
            { x: 0.42, y: 0.3 },
            { x: 0.62, y: 0.42 },
            { x: 0.36, y: 0.52 },
        ],
    },
    {
        id: 'newyear',
        name: 'Pink and violet',
        blurb: 'For a new year, or a new start.',
        photo: newyear,
        spots: [
            { x: 0.46, y: 0.26 },
            { x: 0.64, y: 0.42 },
            { x: 0.34, y: 0.58 },
        ],
    },
];

export const byArrangement = (id?: string): Arrangement =>
    ARRANGEMENTS.find((item) => item.id === id) ?? ARRANGEMENTS[0];

export const arrangementForOccasion = (occ?: string): Arrangement =>
    ARRANGEMENTS.find((item) => item.id === occ) ?? ARRANGEMENTS[0];
