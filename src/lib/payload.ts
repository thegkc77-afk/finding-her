// The whole bouquet travels inside the link. No server, no account, no expiry.

export type Stem = {
    /** flower id from the catalogue */
    f: string;
    /** head position in stage units (0..300, 0..400) */
    x: number;
    y: number;
    /** rotation in degrees */
    r: number;
    /** scale */
    s: number;
};

export type Bouquet = {
    v: 1;
    to: string;
    from: string;
    msg: string;
    paper: string;
    ribbon: string;
    stems: Stem[];
    cap: string;
    /** data URI of the keepsake photo, or '' */
    photo: string;
};

export const EMPTY: Bouquet = {
    v: 1,
    to: '',
    from: '',
    msg: '',
    paper: 'cream',
    ribbon: 'ruby',
    stems: [],
    cap: '',
    photo: '',
};

export const LIMITS = {
    name: 24,
    msg: 320,
    caption: 40,
    stems: 15,
    photoChars: 4600,
};

function toB64(bytes: Uint8Array): string {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)) as unknown as number[]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64(text: string): Uint8Array {
    const b = text.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b.length % 4 === 0 ? '' : '='.repeat(4 - (b.length % 4));
    const bin = atob(b + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
}

const clampText = (value: unknown, max: number): string =>
    typeof value === 'string' ? value.slice(0, max) : '';

/** Pack a bouquet into a URL-safe string. */
export function encode(b: Bouquet): string {
    const packed = [
        1,
        b.to,
        b.from,
        b.msg,
        b.paper,
        b.ribbon,
        b.stems.map((s) => [s.f, Math.round(s.x), Math.round(s.y), Math.round(s.r), Math.round(s.s * 100)]),
        b.cap,
        b.photo,
    ];
    return toB64(new TextEncoder().encode(JSON.stringify(packed)));
}

/** Read a bouquet back. Returns null for anything that is not ours. */
export function decode(raw: string): Bouquet | null {
    try {
        const parsed = JSON.parse(new TextDecoder().decode(fromB64(raw)));
        if (!Array.isArray(parsed) || parsed[0] !== 1) return null;
        const stems: Stem[] = Array.isArray(parsed[6])
            ? parsed[6]
                  .slice(0, LIMITS.stems)
                  .map((row: unknown) => {
                      const [f, x, y, r, s] = row as [string, number, number, number, number];
                      return {
                          f: String(f),
                          x: Number(x) || 0,
                          y: Number(y) || 0,
                          r: Number(r) || 0,
                          s: (Number(s) || 100) / 100,
                      };
                  })
                  .filter((stem: Stem) => typeof stem.f === 'string' && stem.f.length > 0)
            : [];
        return {
            v: 1,
            to: clampText(parsed[1], LIMITS.name),
            from: clampText(parsed[2], LIMITS.name),
            msg: clampText(parsed[3], LIMITS.msg),
            paper: clampText(parsed[4], 20) || 'cream',
            ribbon: clampText(parsed[5], 20) || 'ruby',
            stems,
            cap: clampText(parsed[7], LIMITS.caption),
            photo: clampText(parsed[8], 20000),
        };
    } catch {
        return null;
    }
}

/** The page a bouquet lives on. Inside the hosted viewer the app is served from a
 *  different origin than the address people open, so that case is pinned to the
 *  public address; anywhere else (local dev, another host) the current address wins. */
export const PAGE_URL = 'https://files.instinct.com/0e6iranbnak8-finding-her';

export function pageUrl(): string {
    if (typeof window === 'undefined' || !window.location) return PAGE_URL;
    const { hostname, origin, pathname } = window.location;
    if (/instinctusercontent\.com$|instinct\.com$/.test(hostname)) return PAGE_URL;
    const clean = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
    return `${origin}${clean}`;
}

export function giftUrl(b: Bouquet): string {
    return `${pageUrl()}/g/${encode(b)}`;
}

/** Pull a payload out of a hash, a query string or a /g/ path segment. */
export function readPayload(): Bouquet | null {
    if (typeof window === 'undefined' || !window.location) return null;
    const { hash, search, pathname } = window.location;
    const candidates: string[] = [];
    // the viewer passes the part of the link after the page address into the page as a route
    const routeHash = /\/g\/([A-Za-z0-9\-_]+)/.exec(decodeURIComponent(hash));
    if (routeHash) candidates.push(routeHash[1]);
    const hashMatch = /[#&]b=([A-Za-z0-9\-_]+)/.exec(hash);
    if (hashMatch) candidates.push(hashMatch[1]);
    const queryMatch = /[?&]b=([A-Za-z0-9\-_]+)/.exec(search);
    if (queryMatch) candidates.push(queryMatch[1]);
    const pathMatch = /\/g\/([A-Za-z0-9\-_]+)/.exec(pathname);
    if (pathMatch) candidates.push(pathMatch[1]);
    for (const candidate of candidates) {
        const bouquet = decode(candidate);
        if (bouquet && bouquet.stems.length > 0) return bouquet;
    }
    return null;
}
