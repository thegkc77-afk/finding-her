// The whole bouquet travels inside the link. No server, no account, no expiry.
//
// Two formats are understood on the way in:
//   v2 (current) a packed binary: fixed field order, dictionary indexes for flowers,
//                paper and ribbon, varints for the numbers, raw photo bytes.
//   v1 (legacy)  a base64url of a JSON array. Links made before v2 still open.

import { ALL, PAPERS, RIBBONS } from '../bouquet/catalog';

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
    /** occasion id the gift was made for, e.g. 'newyear'; '' for none */
    occ?: string;
    /** photographed arrangement id; '' for the drawn-bouquet legacy format */
    arr?: string;
    /** a line per bloom, index-matched to the arrangement's spots */
    lines?: string[];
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
    occ: '',
};

export const LIMITS = {
    name: 24,
    msg: 320,
    caption: 40,
    stems: 15,
    line: 90,
    lines: 6,
    photoChars: 2600,
};

const FLOWER_IDS = ALL.map((f) => f.id);
const PAPER_IDS = PAPERS.map((p) => p.id);
const RIBBON_IDS = RIBBONS.map((r) => r.id);

const ESCAPE = 255;

const MIME_TO_CODE: Record<string, number> = { 'image/webp': 1, 'image/jpeg': 2, 'image/png': 3 };
const CODE_TO_MIME = ['', 'image/webp', 'image/jpeg', 'image/png'];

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

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/* ---------- byte writer / reader ---------- */

class Writer {
    private buf: number[] = [];

    u8(value: number): void {
        this.buf.push(value & 0xff);
    }

    varint(value: number): void {
        let v = Math.max(0, Math.round(value));
        do {
            const part = v & 0x7f;
            v = Math.floor(v / 128);
            this.buf.push(v > 0 ? part | 0x80 : part);
        } while (v > 0);
    }

    zig(value: number): void {
        const v = Math.round(value);
        this.varint(v < 0 ? -v * 2 - 1 : v * 2);
    }

    str(text: string): void {
        const bytes = encoder.encode(text);
        this.varint(bytes.length);
        for (let i = 0; i < bytes.length; i += 1) this.buf.push(bytes[i]);
    }

    raw(bytes: Uint8Array): void {
        this.varint(bytes.length);
        for (let i = 0; i < bytes.length; i += 1) this.buf.push(bytes[i]);
    }

    done(): Uint8Array {
        return new Uint8Array(this.buf);
    }
}

class Reader {
    private at = 0;

    constructor(private readonly bytes: Uint8Array) {}

    get left(): number {
        return this.bytes.length - this.at;
    }

    u8(): number {
        if (this.at >= this.bytes.length) throw new Error('short payload');
        return this.bytes[this.at++];
    }

    varint(): number {
        let shift = 1;
        let value = 0;
        for (let i = 0; i < 5; i += 1) {
            const byte = this.u8();
            value += (byte & 0x7f) * shift;
            if ((byte & 0x80) === 0) return value;
            shift *= 128;
        }
        throw new Error('bad varint');
    }

    zig(): number {
        const v = this.varint();
        return v % 2 === 1 ? -(v + 1) / 2 : v / 2;
    }

    str(max: number): string {
        const length = this.varint();
        if (length > this.left) throw new Error('short string');
        const slice = this.bytes.subarray(this.at, this.at + length);
        this.at += length;
        return decoder.decode(slice).slice(0, max);
    }

    raw(): Uint8Array {
        const length = this.varint();
        if (length > this.left) throw new Error('short blob');
        const slice = this.bytes.subarray(this.at, this.at + length);
        this.at += length;
        return slice;
    }
}

/* ---------- photo helpers ---------- */

function photoToBytes(dataUrl: string): { code: number; bytes: Uint8Array } | null {
    const match = /^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
    if (!match) return null;
    const code = MIME_TO_CODE[match[1]] ?? 2;
    try {
        const bin = atob(match[2]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        return bytes.length > 0 ? { code, bytes } : null;
    } catch {
        return null;
    }
}

function bytesToPhoto(code: number, bytes: Uint8Array): string {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)) as unknown as number[]);
    }
    return `data:${CODE_TO_MIME[code] ?? 'image/jpeg'};base64,${btoa(bin)}`;
}

/* ---------- encode ---------- */

const FLAGS = { photo: 1, cap: 2, arr: 4 };

function encodeV2(b: Bouquet): string {
    const w = new Writer();
    w.u8(2);

    const photo = b.photo ? photoToBytes(b.photo) : null;
    const cap = clampText(b.cap, LIMITS.caption);
    const arr = clampText(b.arr ?? '', 16);
    const lines = (b.lines ?? []).slice(0, LIMITS.lines).map((line) => clampText(line, LIMITS.line));
    w.u8((photo ? FLAGS.photo : 0) | (cap ? FLAGS.cap : 0) | (arr ? FLAGS.arr : 0));

    w.str(clampText(b.to, LIMITS.name));
    w.str(clampText(b.from, LIMITS.name));
    w.str(clampText(b.msg, LIMITS.msg));

    const paperIndex = PAPER_IDS.indexOf(b.paper);
    if (paperIndex >= 0) w.u8(paperIndex);
    else {
        w.u8(ESCAPE);
        w.str(clampText(b.paper, 20));
    }

    const ribbonIndex = RIBBON_IDS.indexOf(b.ribbon);
    if (ribbonIndex >= 0) w.u8(ribbonIndex);
    else {
        w.u8(ESCAPE);
        w.str(clampText(b.ribbon, 20));
    }

    w.str(clampText(b.occ ?? '', 16));

    const stems = b.stems.slice(0, LIMITS.stems);
    w.varint(stems.length);
    for (const stem of stems) {
        const flowerIndex = FLOWER_IDS.indexOf(stem.f);
        if (flowerIndex >= 0) w.u8(flowerIndex);
        else {
            w.u8(ESCAPE);
            w.str(String(stem.f).slice(0, 24));
        }
        w.varint(Math.max(0, Math.round(stem.x)));
        w.varint(Math.max(0, Math.round(stem.y)));
        w.zig(Math.round(stem.r));
        w.varint(Math.max(0, Math.round(stem.s * 100)));
    }

    if (cap) w.str(cap);
    if (photo) {
        w.u8(photo.code);
        w.raw(photo.bytes);
    }

    if (arr) {
        w.str(arr);
        w.varint(lines.length);
        for (const line of lines) w.str(line);
    }

    return toB64(w.done());
}

/* ---------- decode ---------- */

function decodeV2(bytes: Uint8Array): Bouquet | null {
    const r = new Reader(bytes);
    if (r.u8() !== 2) return null;
    const flags = r.u8();

    const to = r.str(LIMITS.name);
    const from = r.str(LIMITS.name);
    const msg = r.str(LIMITS.msg);

    const readKey = (ids: string[], fallback: string): string => {
        const index = r.u8();
        if (index === ESCAPE) return r.str(20) || fallback;
        return ids[index] ?? fallback;
    };
    const paper = readKey(PAPER_IDS, 'cream');
    const ribbon = readKey(RIBBON_IDS, 'ruby');
    const occ = r.str(16);

    const count = Math.min(r.varint(), LIMITS.stems);
    const stems: Stem[] = [];
    for (let i = 0; i < count; i += 1) {
        const index = r.u8();
        const f = index === ESCAPE ? r.str(24) : FLOWER_IDS[index];
        const x = r.varint();
        const y = r.varint();
        const rot = r.zig();
        const scale = r.varint();
        if (f) stems.push({ f, x, y, r: rot, s: (scale || 100) / 100 });
    }

    const cap = flags & FLAGS.cap ? r.str(LIMITS.caption) : '';

    let photo = '';
    if (flags & FLAGS.photo) {
        const code = r.u8();
        const bytes = r.raw();
        if (bytes.length > 0 && bytes.length < 60000) photo = bytesToPhoto(code, bytes);
    }

    let arr = '';
    let lines: string[] = [];
    if (flags & FLAGS.arr) {
        arr = r.str(16);
        const lineCount = Math.min(r.varint(), LIMITS.lines);
        for (let i = 0; i < lineCount; i += 1) lines.push(r.str(LIMITS.line));
    }

    return { v: 1, to, from, msg, paper, ribbon, stems, cap, photo, occ, arr, lines };
}

function decodeV1(raw: string): Bouquet | null {
    const parsed = JSON.parse(decoder.decode(fromB64(raw)));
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
        occ: '',
    };
}

/** Pack a bouquet into a URL-safe string. */
export function encode(b: Bouquet): string {
    return encodeV2(b);
}

/** Read a bouquet back. Returns null for anything that is not ours. */
export function decode(raw: string): Bouquet | null {
    try {
        const bytes = fromB64(raw);
        if (bytes.length > 0 && bytes[0] === 2) return decodeV2(bytes);
    } catch {
        /* fall through to the legacy format */
    }
    try {
        return decodeV1(raw);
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
