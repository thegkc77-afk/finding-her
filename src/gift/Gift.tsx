import React from 'react';
import { Bouquet } from '../bouquet/Bouquet';
import type { Bouquet as BouquetData } from '../lib/payload';
import { Wordmark } from '../brand/Wordmark';
import { Link } from '../lib/router';

const COPY = {
    en: {
        open: 'Tap to open',
        again: 'Open it again',
        skip: 'Skip ahead',
        back: 'Back to editing',
        waiting: 'A bouquet is waiting for you',
    },
    hi: {
        open: 'Kholne ke liye tap karo',
        again: 'Dobara kholo',
        skip: 'Aage badho',
        back: 'Wapas editing me',
        waiting: 'Ek bouquet tumhara intezaar kar raha hai',
    },
};

type Phase = 'sealed' | 'bloom' | 'open';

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
    const [photoOk, setPhotoOk] = React.useState(true);
    const isNewYear = bouquet.occ === 'newyear';
    const [lang, setLang] = React.useState<'en' | 'hi'>('en');
    const timers = React.useRef<number[]>([]);
    const copy = COPY[lang];

    const reduced = React.useMemo(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }, []);

    React.useEffect(() => () => {
        timers.current.forEach((id) => window.clearTimeout(id));
    }, []);

    const clearTimers = () => {
        timers.current.forEach((id) => window.clearTimeout(id));
        timers.current = [];
    };

    const start = () => {
        clearTimers();
        if (reduced) {
            setPhase('open');
            return;
        }
        setPhase('bloom');
        const total = 260 + bouquet.stems.length * 230 + 1000;
        timers.current.push(window.setTimeout(() => setPhase('open'), total));
    };

    const replay = () => {
        clearTimers();
        setPhase('sealed');
    };

    const forLine = bouquet.to ? `For ${bouquet.to}` : 'For you';
    const fromLine = bouquet.from ? `from ${bouquet.from}` : '';

    return (
        <div className={`bq-gift${preview ? ' is-preview' : ''}${isNewYear ? ' bq-gift--ny' : ''}`}>
            {isNewYear ? (
                <p className="bq-ny-band">
                    <span>Happy New Year</span>
                </p>
            ) : null}
            <div className="bq-gift-bar">
                <p className="bq-gift-for">
                    {phase === 'sealed' ? copy.waiting : forLine}
                    {phase !== 'sealed' && fromLine ? <span className="bq-gift-from">, {fromLine}</span> : null}
                </p>
                <button
                    type="button"
                    className="bq-lang"
                    onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                    aria-label="Change the words on this page"
                >
                    {lang === 'en' ? 'EN' : 'Hinglish'}
                </button>
            </div>

            {phase === 'sealed' ? (
                <div className="bq-sealed-wrap">
                    <button type="button" className="bq-sealed" onClick={start} aria-label={copy.open}>
                        <span className="bq-sealed-inner">
                            <span className="bq-sealed-flap" />
                            <span className="bq-sealed-seal">
                                <svg viewBox="-16 -16 32 32" aria-hidden="true">
                                    <g fill="none" stroke="#f8e9d4" strokeWidth="1.5" strokeLinecap="round">
                                        <circle r="4.2" />
                                        {[0, 60, 120, 180, 240, 300].map((angle) => (
                                            <path
                                                key={angle}
                                                d="M0,-5.4 C-3.4,-8 -3.4,-13 0,-14 C3.4,-13 3.4,-8 0,-5.4 Z"
                                                transform={`rotate(${angle})`}
                                            />
                                        ))}
                                    </g>
                                </svg>
                            </span>
                            <span className="bq-sealed-to">{forLine}</span>
                            {bouquet.from ? <span className="bq-sealed-from">from {bouquet.from}</span> : null}
                            <span className="bq-sealed-hint">{copy.open}</span>
                        </span>
                    </button>
                    {preview ? (
                        <div className="bq-preview-foot">
                            <button type="button" className="bq-mini-btn" onClick={onExit}>
                                {copy.back}
                            </button>
                            <span className="bq-preview-note">Preview · this is exactly what she sees</span>
                        </div>
                    ) : null}
                </div>
            ) : (
                <div className={`bq-gift-body${phase === 'open' ? ' is-open' : ''}`}>
                    <div className="bq-gift-left">
                    <div className={`bq-gift-stage${phase === 'open' ? ' is-open' : ''}`}>
                        <Bouquet
                            stems={bouquet.stems}
                            paper={bouquet.paper}
                            ribbon={bouquet.ribbon}
                            animate={phase === 'bloom'}
                        />
                    </div>

                    {phase === 'bloom' ? (
                        <button type="button" className="bq-skip" onClick={() => { clearTimers(); setPhase('open'); }}>
                            {copy.skip}
                        </button>
                    ) : null}
                    </div>

                    {phase === 'open' ? (
                        <div className="bq-reveal">
                            {bouquet.photo && photoOk ? (
                                <figure className="bq-polaroid">
                                    <img
                                        src={bouquet.photo}
                                        alt="A photo kept with this bouquet"
                                        onError={() => setPhotoOk(false)}
                                    />
                                    {bouquet.cap ? <figcaption>{bouquet.cap}</figcaption> : null}
                                </figure>
                            ) : null}

                            <div className="bq-letter">
                                {bouquet.msg ? <p className="bq-letter-text">{bouquet.msg}</p> : null}
                                {bouquet.from ? <p className="bq-letter-sign">— {bouquet.from}</p> : null}
                            </div>

                            <div className="bq-reveal-foot">
                                <button type="button" className="bq-mini-btn" onClick={replay}>
                                    {copy.again}
                                </button>
                                {onExit ? (
                                    <button type="button" className="bq-mini-btn" onClick={onExit}>
                                        {copy.back}
                                    </button>
                                ) : null}
                            </div>
                            {preview ? <p className="bq-preview-note">Preview · this is exactly what she sees</p> : null}
                        </div>
                    ) : null}
                </div>
            )}

            <footer className="bq-gift-foot">
                {preview ? (
                    <Wordmark tone="cream" />
                ) : (
                    <Link to="/" className="bq-back">
                        <Wordmark tone="cream" />
                    </Link>
                )}
            </footer>
        </div>
    );
}
