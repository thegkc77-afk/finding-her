import React from 'react';
import giftPhoto from '../photos/bouquets/gift.jpg';
import { byArrangement } from '../bouquet/arrangements';
import type { Bouquet as BouquetData } from '../lib/payload';
import { Wordmark } from '../brand/Wordmark';
import { Link } from '../lib/router';

/**
 * The page the recipient opens.
 *
 * sealed  -> envelope on paper, "Someone made something for you", tap to open
 * bouquet -> a photograph of a real bouquet; some blooms carry a line of the
 *            sender's note. Tap a bloom, read it, the dashes fill in.
 * keepsake-> "One more thing", the full note, and a way to send one back.
 */

const SPOTS: { x: number; y: number }[] = [
    { x: 0.47, y: 0.42 },
    { x: 0.24, y: 0.14 },
    { x: 0.82, y: 0.58 },
    { x: 0.2, y: 0.54 },
    { x: 0.52, y: 0.2 },
    { x: 0.5, y: 0.78 },
];

const COPY = {
    en: {
        waiting: 'A bouquet is waiting for you',
        open: 'Tap to open',
        hint: 'Tap a flower — some of them have something to say.',
        enough: "I've seen enough — continue",
        more: 'One more thing…',
        keep: 'Keep this bouquet. Come back whenever you need a little reminder.',
        back: 'Send something back',
        again: 'Open it again',
        from: 'from',
        found: 'found',
    },
    hi: {
        waiting: 'Ek bouquet tumhara intezaar kar raha hai',
        open: 'Kholne ke liye tap karo',
        hint: 'Kisi phool ko tap karo — kuch ke paas kehne ke liye kuch hai.',
        enough: 'Bas, aage badho',
        more: 'Ek baat aur…',
        keep: 'Is bouquet ko rakh lo. Jab bhi yaad dilana ho, wapas aa jao.',
        back: 'Kuch wapas bhejo',
        again: 'Dobara kholo',
        from: 'from',
        found: 'mile',
    },
};

type Phase = 'sealed' | 'bouquet' | 'keepsake';

export function Gift({
    bouquet,
    onExit,
    preview = false,
}: {
    bouquet: BouquetData;
    onExit?: () => void;
    preview?: boolean;
}) {
    const [phase, setPhase] = React.useState<Phase>('sealed');
    const [lang, setLang] = React.useState<'en' | 'hi'>('en');
    const [photoOk, setPhotoOk] = React.useState(true);
    const [found, setFound] = React.useState<number[]>([]);
    const [open, setOpen] = React.useState<number | null>(null);
    // Sound is made in the page, not loaded: a soft open, a small chime per bloom.
    // Default on, remembered per device, and never a note before she taps something.
    const [sound, setSound] = React.useState<boolean>(() => {
        try {
            return window.localStorage.getItem('fh-sound') !== 'off';
        } catch {
            return true;
        }
    });
    const audio = React.useRef<AudioContext | null>(null);
    const ctx = () => {
        if (!audio.current) {
            const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!Ctor) return null;
            audio.current = new Ctor();
        }
        if (audio.current.state === 'suspended') void audio.current.resume();
        return audio.current;
    };
    const note = (freq: number, at: number, dur: number, level: number) => {
        const ac = ctx();
        if (!ac) return;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ac.currentTime + at;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(level, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain).connect(ac.destination);
        osc.start(t);
        osc.stop(t + dur + 0.05);
    };
    const playOpen = () => {
        if (!sound) return;
        note(392, 0, 0.5, 0.05);
        note(523.25, 0.1, 0.6, 0.045);
        note(659.25, 0.22, 0.7, 0.035);
    };
    const playChime = (index: number) => {
        if (!sound) return;
        const base = 784 * Math.pow(2, index / 12);
        note(base, 0, 0.34, 0.045);
        note(base * 1.5, 0.07, 0.42, 0.028);
    };
    const toggleSound = () => {
        setSound((current) => {
            const next = !current;
            try {
                window.localStorage.setItem('fh-sound', next ? 'on' : 'off');
            } catch {
                /* private mode: the choice lasts for this visit only */
            }
            if (next) note(523.25, 0, 0.25, 0.03);
            return next;
        });
    };

    const copy = COPY[lang];

    // The sender's own words. A photographed bouquet carries one line per bloom,
    // in the same places the sender tapped; a legacy drawn bouquet falls back to
    // splitting the note across the fixed spots.
    const arrangement = React.useMemo(() => byArrangement(bouquet.arr), [bouquet.arr]);

    const items = React.useMemo(() => {
        const written = (bouquet.lines ?? []).map((text) => (text ?? '').trim());
        if (written.some(Boolean)) {
            return written
                .map((text, index) => ({ text, spot: arrangement.spots[index] }))
                .filter((item) => item.text && item.spot);
        }
        const raw = (bouquet.msg || '').trim();
        if (!raw) return [] as { text: string; spot: { x: number; y: number } }[];
        const parts = raw
            .split(/\n+/)
            .flatMap((p) => p.split(/(?<=[.!?…])\s+/))
            .map((s) => s.trim())
            .filter(Boolean);
        const fallbackSpots = bouquet.arr ? arrangement.spots : SPOTS;
        return (parts.length ? parts : [raw])
            .slice(0, fallbackSpots.length)
            .map((text, index) => ({ text, spot: fallbackSpots[index] }));
    }, [bouquet.lines, bouquet.msg, arrangement]);

    const spots = items.map((item) => item.spot);
    const lines = items.map((item) => item.text);
    const photo = bouquet.arr ? arrangement.photo : giftPhoto;
    const allFound = found.length >= spots.length;

    const tap = (i: number) => {
        if (!found.includes(i)) playChime(found.length);
        setOpen(i);
        setFound((f) => (f.includes(i) ? f : [...f, i]));
    };

    const forLine = bouquet.to ? `For ${bouquet.to}` : 'For you';

    return (
        <div className={`fh-gift${preview ? ' is-preview' : ''}`}>
            <div className="fh-gift-top">
                <Link to="/" className="fh-gift-close" aria-label="Close">
                    ×
                </Link>
                <span className="fh-gift-topline">{phase === 'sealed' ? '' : forLine}</span>
                <button
                    type="button"
                    className="fh-gift-sound"
                    aria-pressed={sound}
                    aria-label={sound ? 'Sound on' : 'Sound off'}
                    title={sound ? 'Sound on' : 'Sound off'}
                    onClick={toggleSound}
                >
                    {sound ? '♪' : '✕'}
                </button>
                <button
                    type="button"
                    className="fh-gift-lang"
                    onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                    aria-label="Change the words on this page"
                >
                    {lang === 'en' ? 'EN' : 'HI'}
                </button>
            </div>

            {phase === 'sealed' ? (
                <div className="fh-seal-scene">
                    <p className="fh-seal-kicker">{forLine}</p>
                    <h1 className="fh-seal-title">Someone made something for you.</h1>
                    <button type="button" className="fh-envelope" onClick={() => { playOpen(); setPhase('bouquet'); }} aria-label={copy.open}>
                        <span className="fh-envelope-flap" />
                        <span className="fh-envelope-seal">
                            <svg viewBox="-16 -16 32 32" aria-hidden="true">
                                <g fill="none" stroke="#f6e3c8" strokeWidth="1.4" strokeLinecap="round">
                                    <circle r="4" />
                                    {[0, 60, 120, 180, 240, 300].map((a) => (
                                        <path key={a} d="M0,-5.2 C-3.2,-7.8 -3.2,-12.6 0,-13.6 C3.2,-12.6 3.2,-7.8 0,-5.2 Z" transform={`rotate(${a})`} />
                                    ))}
                                </g>
                            </svg>
                        </span>
                        <span className="fh-envelope-name">{bouquet.from ? `from ${bouquet.from}` : copy.waiting}</span>
                        <span className="fh-envelope-hint">{copy.open}</span>
                    </button>
                </div>
            ) : null}

            {phase === 'bouquet' ? (
                <div className="fh-bouquet-scene">
                    <p className="fh-script">{copy.hint}</p>
                    <div className="fh-photo-wrap">
                        <img src={photo} alt={`A bouquet: ${arrangement.name.toLowerCase()}`} className="fh-photo" />
                        {spots.map((s, i) => (
                            <button
                                key={i}
                                type="button"
                                className={`fh-spot${found.includes(i) ? ' is-found' : ''}${open === i ? ' is-open' : ''}`}
                                style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
                                onClick={() => tap(i)}
                                aria-label={found.includes(i) ? 'Read this again' : 'Open this flower'}
                            >
                                <span className="fh-spot-dot" />
                            </button>
                        ))}
                    </div>

                    <div className="fh-dashes" aria-hidden="true">
                        {spots.map((_, i) => (
                            <span key={i} className={found.includes(i) ? 'is-on' : ''} />
                        ))}
                        <em>
                            {found.length} / {spots.length} {copy.found}
                        </em>
                    </div>

                    <div className={`fh-bloom-note${open !== null ? ' is-visible' : ''}`} aria-live="polite">
                        {open !== null ? <p>{lines[open]}</p> : null}
                    </div>

                    <button type="button" className="fh-cta" onClick={() => setPhase('keepsake')}>
                        {copy.enough}
                    </button>
                </div>
            ) : null}

            {phase === 'keepsake' ? (
                <div className="fh-keep-scene">
                    <p className="fh-keep-kicker">{copy.more}</p>
                    <h2 className="fh-keep-title">{copy.keep}</h2>

                    {bouquet.photo && photoOk ? (
                        <figure className="fh-keep-photo">
                            <img src={bouquet.photo} alt="A photo kept with this bouquet" onError={() => setPhotoOk(false)} />
                            {bouquet.cap ? <figcaption>{bouquet.cap}</figcaption> : null}
                        </figure>
                    ) : null}

                    <div className="fh-keep-letter">
                        {bouquet.msg ? <p>{bouquet.msg}</p> : null}
                        {bouquet.from ? <span>— {bouquet.from}</span> : null}
                    </div>

                    <div className="fh-keep-foot">
                        <Link to="/create" className="fh-cta">
                            {copy.back}
                        </Link>
                        <button type="button" className="fh-ghost" onClick={() => { setPhase('sealed'); setFound([]); setOpen(null); }}>
                            {copy.again}
                        </button>
                    </div>
                    {preview ? <p className="fh-preview-note">Preview · this is exactly what she sees</p> : null}
                </div>
            ) : null}

            <footer className="fh-gift-foot">
                <Wordmark tone="cream" />
                {allFound && phase === 'bouquet' ? <span className="fh-gift-allfound">You found them all</span> : null}
            </footer>
        </div>
    );
}
