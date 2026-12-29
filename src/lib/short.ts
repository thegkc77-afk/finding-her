// Long gift links get a short front. Free, keyless services only: no account,
// no key, nothing to configure. If none of them answer, the full link is still
// the link and the page says so.

const TIMEOUT_MS = 8000;

function clean(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const text = value.trim().replace(/^http:\/\//i, 'https://');
    return /^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9_-]{2,}$/i.test(text) ? text : null;
}

async function withTimeout(url: string, init?: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        return await fetch(url, { ...init, signal: controller.signal, headers: { Accept: 'application/json', ...(init?.headers || {}) } });
    } finally {
        clearTimeout(timer);
    }
}

async function viaIsGd(url: string, host: string): Promise<string | null> {
    const res = await withTimeout(`${host}/create.php?format=json&url=${encodeURIComponent(url)}`);
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { shorturl?: string; errormessage?: string } | null;
    return clean(data?.shorturl);
}

async function viaSpoo(url: string): Promise<string | null> {
    const res = await withTimeout('https://spoo.me/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: `url=${encodeURIComponent(url)}`,
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { short_url?: string } | null;
    return clean(data?.short_url);
}

const SERVICES: ((url: string) => Promise<string | null>)[] = [
    (url) => viaIsGd(url, 'https://is.gd'),
    (url) => viaIsGd(url, 'https://v.gd'),
    viaSpoo,
];

/** A short link for `url`, or null when every service refused or timed out. */
export async function shorten(url: string): Promise<string | null> {
    for (const service of SERVICES) {
        try {
            const short = await service(url);
            if (short && short.length < url.length) return short;
        } catch {
            /* try the next one */
        }
    }
    return null;
}
