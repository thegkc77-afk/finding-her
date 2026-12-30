// A song on the bouquet.
//
// Nothing is downloaded: the sender pastes a YouTube link, picks the slice he
// wants, and her page plays that slice through YouTube's own player. The player
// is only ever created after she taps to open, and it is served from the
// no-cookie domain, so Google gets no cookie and no view of the page before then.

export type Song = {
    /** the 11-character YouTube video id */
    v: string;
    /** where the slice starts, in whole seconds */
    s: number;
    /** where it stops, in whole seconds */
    e: number;
};

const ID = /^[A-Za-z0-9_-]{11}$/;

/** How much of a song can be sent: a piece, not the whole track. */
export const SONG_LIMITS = {
    minLength: 5,
    maxLength: 90,
    maxStart: 3600,
    defaultStart: 0,
    defaultEnd: 30,
    title: 90,
};

/** Pull a video id out of every form of YouTube link a phone can paste. */
export function parseSongId(input: string): string | null {
    const text = (input || '').trim();
    if (!text) return null;
    if (ID.test(text)) return text;

    let url: URL;
    try {
        url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
    } catch {
        return null;
    }
    const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
    const known = host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com';
    if (!known) return null;

    if (host === 'youtu.be') {
        const first = url.pathname.split('/').filter(Boolean)[0] ?? '';
        return ID.test(first) ? first : null;
    }

    const v = url.searchParams.get('v');
    if (v && ID.test(v)) return v;

    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v', 'e'].includes(parts[0]) && ID.test(parts[1])) {
        return parts[1];
    }
    return null;
}

/** 83 -> "1:23" */
export function clock(seconds: number): string {
    const total = Math.max(0, Math.round(seconds));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** "1:23", "83", "0:07" -> seconds; null when it is not a time. */
export function parseClock(text: string): number | null {
    const value = (text || '').trim();
    if (!value) return null;
    const pair = /^(\d{1,2}):([0-5]?\d)$/.exec(value);
    if (pair) return Number(pair[1]) * 60 + Number(pair[2]);
    if (/^\d{1,4}$/.test(value)) return Number(value);
    return null;
}

/** A slice that can be sent, or null. Keeps start and end inside the limits. */
export function cleanSong(song: Song | null | undefined): Song | null {
    if (!song || !ID.test(song.v)) return null;
    const s = Math.min(SONG_LIMITS.maxStart, Math.max(0, Math.round(song.s)));
    const rawEnd = Math.max(0, Math.round(song.e));
    const e = Math.min(s + SONG_LIMITS.maxLength, Math.max(s + SONG_LIMITS.minLength, rawEnd));
    return { v: song.v, s, e };
}

/** The still that shows him he pasted the right song. */
export function songThumb(id: string): string {
    return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/**
 * The player. Controls off, branding off, and it never autoplays until the tap
 * that opens the bouquet - that tap is the gesture the browser wants.
 */
export function songEmbed(song: Song, autoplay: boolean): string {
    const params = new URLSearchParams({
        start: String(song.s),
        end: String(song.e),
        autoplay: autoplay ? '1' : '0',
        controls: '0',
        modestbranding: '1',
        rel: '0',
        playsinline: '1',
        enablejsapi: '1',
        loop: '0',
    });
    return `https://www.youtube-nocookie.com/embed/${song.v}?${params.toString()}`;
}

/** The song's own title, so he can check it is the right one before he sends it. */
export async function songTitle(id: string): Promise<string> {
    const lookups = [
        `https://noembed.com/embed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
        `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`,
    ];
    for (const url of lookups) {
        try {
            const response = await fetch(url, { referrerPolicy: 'no-referrer' });
            if (!response.ok) continue;
            const data: unknown = await response.json();
            const title = (data as { title?: unknown })?.title;
            if (typeof title === 'string' && title.trim()) return title.trim().slice(0, SONG_LIMITS.title);
        } catch {
            /* the next lookup, or no title at all */
        }
    }
    return '';
}
