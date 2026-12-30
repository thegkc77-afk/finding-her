// The whole bouquet travels inside the link. No server, no account, no expiry.
//
// v3 (current) a packed binary: vessel, ribbon, then every item in stack order
//              with its type, colour, position, rotation, scale and line.
// v2, v1       older links still open: v2 was the photographed-arrangement
//              format, v1 the first drawn bouquet.

import { COLOURS, RIBBONS, VESSELS, isFoliage } from '../bouquet/palette';
import { cleanSong, type Song } from './song';

export type Stem = {
    /** flower or foliage id */
    f: string;
    /** colour family id */
    colour: string;
    /** head position in stage units */
    x: number;
    y: number;
    /** rotation in degrees */
    r: number;
    /** scale */
    s: number;
    /** the line the sender writes on this bloom */
    line?: string;
};

export type Bouquet = {
    v: 1;
    to: string;
    from: string;
    msg: string;
    /** vessel id: a wrap or a vase */
    vessel: string;
    ribbon: string;
    stems: Stem[];
    cap: string;
    /** data URI of the keepsake photo, or '' */
    photo: string;
    /** occasion id the gift was made for, e.g. 'newyear'; '' for none */
    occ?: string;
    /** legacy: photographed arrangement id from v2 links */
    arr?: string;
    /** a song on the bouquet: the video, and the slice that plays */
    song?: Song;
};

export const EMPTY: Bouquet = {
    v: 1,
    to: '',
    from: '',
    msg: '',
    vessel: 'kraft',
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
    stems: 24,
    line: 90,
    lines: 24,
    photoChars: 2600,
};

// This list is the wire format: items are keyed by their index, so append only.
// Never reorder or remove an id, or a link made earlier opens as a different flower.
const ITEM_IDS = [
    'rose',
    'peony',
    'tulip',
    'ranunculus',
    'sunflower',
    'daisy',
    'hydrangea',
    'carnation',
    'eucalyptus',
    'ruscus',
    'fern',
    'palm',
    'gypsophila',
];
const COLOUR_IDS = COLOURS.map((c) => c.id);
const VESSEL_IDS = VESSELS.map((v) => v.id);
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

const clampText = (value: unknown, max: number): string => (typeof value === 'string' ? value.slice(0, max) : '');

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

const FLAGS = { photo: 1, cap: 2, occ: 4, song: 8 };

function encodeV3(b: Bouquet): string {
    const w = new Writer();
    w.u8(3);

    const photo = b.photo ? photoToBytes(b.photo) : null;
    const cap = clampText(b.cap, LIMITS.caption);
    const occ = clampText(b.occ ?? '', 16);
    const song = cleanSong(b.song);
    w.u8(
        (photo ? FLAGS.photo : 0) |
            (cap ? FLAGS.cap : 0) |
            (occ ? FLAGS.occ : 0) |
            (song ? FLAGS.song : 0),
    );

    w.str(clampText(b.to, LIMITS.name));
    w.str(clampText(b.from, LIMITS.name));
    w.str(clampText(b.msg, LIMITS.msg));

    const writeKey = (ids: string[], value: string) => {
        const index = ids.indexOf(value);
        if (index >= 0) w.u8(index);
        else {
            w.u8(ESCAPE);
            w.str(value.slice(0, 20));
        }
    };
    writeKey(VESSEL_IDS, b.vessel);
    writeKey(RIBBON_IDS, b.ribbon);

    const stems = b.stems.slice(0, LIMITS.stems);
    w.varint(stems.length);
    for (const stem of stems) {
        writeKey(ITEM_IDS, stem.f);
        writeKey(COLOUR_IDS, stem.colour);
        w.varint(Math.max(0, Math.round(stem.x)));
        w.varint(Math.max(0, Math.round(stem.y)));
        w.zig(Math.round(stem.r));
        w.varint(Math.max(0, Math.round(stem.s * 100)));
        const line = clampText(stem.line ?? '', LIMITS.line);
        w.u8(line ? 1 : 0);
        if (line) w.str(line);
    }

    if (cap) w.str(cap);
    if (photo) {
        w.u8(photo.code);
        w.raw(photo.bytes);
    }
    if (occ) w.str(occ);
    if (song) {
        // 11 characters and two numbers: a song costs the link about 15 characters
        w.str(song.v);
        w.varint(song.s);
        w.varint(song.e);
    }

    return toB64(w.done());
}

/* ---------- decode ---------- */

function readKey(r: Reader, ids: string[], fallback: string): string {
    const index = r.u8();
    if (index === ESCAPE) return r.str(20) || fallback;
    return ids[index] ?? fallback;
}

function decodeV3(bytes: Uint8Array): Bouquet | null {
    const r = new Reader(bytes);
    if (r.u8() !== 3) return null;
    const flags = r.u8();

    const to = r.str(LIMITS.name);
    const from = r.str(LIMITS.name);
    const msg = r.str(LIMITS.msg);
    const vessel = readKey(r, VESSEL_IDS, 'kraft');
    const ribbon = readKey(r, RIBBON_IDS, 'ruby');

    const count = Math.min(r.varint(), LIMITS.stems);
    const stems: Stem[] = [];
    for (let i = 0; i < count; i += 1) {
        const f = readKey(r, ITEM_IDS, 'rose');
        const colour = readKey(r, COLOUR_IDS, 'red');
        const x = r.varint();
        const y = r.varint();
        const rot = r.zig();
        const scale = r.varint();
        const hasLine = r.u8();
        const line = hasLine ? r.str(LIMITS.line) : '';
        stems.push({ f, colour, x, y, r: rot, s: (scale || 100) / 100, line });
    }

    const cap = flags & FLAGS.cap ? r.str(LIMITS.caption) : '';
    let photo = '';
    if (flags & FLAGS.photo) {
        const code = r.u8();
        const raw = r.raw();
        if (raw.length > 0 && raw.length < 60000) photo = bytesToPhoto(code, raw);
    }
    const occ = flags & FLAGS.occ ? r.str(16) : '';
    let song: Song | undefined;
    if (flags & FLAGS.song) {
        const v = r.str(11);
        const s = r.varint();
        const e = r.varint();
        song = cleanSong({ v, s, e }) ?? undefined;
    }

    return { v: 1, to, from, msg, vessel, ribbon, stems, cap, photo, occ, song };
}

/** v2: a photographed arrangement plus a line per bloom. Mapped onto the new model. */
function decodeV2(bytes: Uint8Array): Bouquet | null {
    const r = new Reader(bytes);
    if (r.u8() !== 2) return null;
    const flags = r.u8();

    const to = r.str(LIMITS.name);
    const from = r.str(LIMITS.name);
    const msg = r.str(LIMITS.msg);
    const vessel = r.u8() === ESCAPE ? r.str(20) || 'kraft' : 'kraft';
    const ribbon = readKey(r, RIBBON_IDS, 'ruby');
    const occ = r.str(16);

    const count = Math.min(r.varint(), 15);
    const stems: Stem[] = [];
    for (let i = 0; i < count; i += 1) {
        if (r.u8() === ESCAPE) r.str(24);
        const x = r.varint();
        const y = r.varint();
        const rot = r.zig();
        const scale = r.varint();
        stems.push({ f: 'rose', colour: 'red', x, y, r: rot, s: (scale || 100) / 100 });
    }

    const cap = flags & 2 ? r.str(LIMITS.caption) : '';
    let photo = '';
    if (flags & 1) {
        const code = r.u8();
        const raw = r.raw();
        if (raw.length > 0 && raw.length < 60000) photo = bytesToPhoto(code, raw);
    }
    let arr = '';
    let lines: string[] = [];
    if (flags & 4) {
        arr = r.str(16);
        const lineCount = Math.min(r.varint(), 6);
        for (let i = 0; i < lineCount; i += 1) lines.push(r.str(LIMITS.line));
    }
    // a v2 gift opened now shows the lines it carried, one per bloom it had
    lines.forEach((line, i) => {
        if (stems[i]) stems[i].line = line;
    });

    return { v: 1, to, from, msg, vessel, ribbon, stems, cap, photo, occ, arr };
}

/** v1: base64url of a JSON array. */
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
                      colour: 'red',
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
        vessel: clampText(parsed[4], 20) || 'kraft',
        ribbon: clampText(parsed[5], 20) || 'ruby',
        stems,
        cap: clampText(parsed[7], LIMITS.caption),
        photo: clampText(parsed[8], 20000),
        occ: '',
    };
}

/** Pack a bouquet into a URL-safe string. */
export function encode(b: Bouquet): string {
    return encodeV3(b);
}

/** Read a bouquet back. Returns null for anything that is not ours. */
export function decode(raw: string): Bouquet | null {
    try {
        const bytes = fromB64(raw);
        if (bytes.length > 0 && bytes[0] === 3) return decodeV3(bytes);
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

/** The address people open. */
export const PAGE_URL = 'https://thegkc77-afk.github.io/finding-her';

export function pageUrl(): string {
    if (typeof window === 'undefined' || !window.location) return PAGE_URL;
    const { hostname, origin, pathname } = window.location;
    if (/instinctusercontent\.com$|instinct\.com$/.test(hostname)) return PAGE_URL;
    const clean = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
    return `${origin}${clean}`;
}

export function giftUrl(b: Bouquet): string {
    return `${pageUrl()}/#/g/${encode(b)}`;
}

/** Pull a payload out of a hash, a query string or a /g/ path segment. */
export function readPayload(): Bouquet | null {
    if (typeof window === 'undefined' || !window.location) return null;
    const { hash, search, pathname } = window.location;
    const candidates: string[] = [];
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

/** Build the model the renderer wants from a decoded bouquet. */
export function compositionOf(b: Bouquet) {
    return {
        vessel: b.vessel,
        ribbon: b.ribbon,
        items: b.stems.map((s) => ({
            f: s.f,
            colour: s.colour || (isFoliage(s.f) ? 'green' : 'red'),
            x: s.x,
            y: s.y,
            r: s.r,
            s: s.s,
            line: s.line,
        })),
    };
}
