import React from 'react';
import { CopyButton } from '@instinct/files';
import { Bouquet } from '../bouquet/Bouquet';
import { FLOWERS, FOLIAGE, PAPERS, RIBBONS, STARTER, byId } from '../bouquet/catalog';
import { FlowerHead } from '../bouquet/Flower';
import { LIMITS, giftUrl } from '../lib/payload';
import { occasionFromHash } from '../landing/occasions';
import { ARRANGEMENTS, arrangementForOccasion } from '../bouquet/arrangements';
import type { Bouquet as BouquetData, Stem } from '../lib/payload';
import { preparePhoto } from '../lib/photo';
import { shorten } from '../lib/short';
import { Gift } from '../gift/Gift';
import { Wordmark } from '../brand/Wordmark';
import { Link } from '../lib/router';

type Tab = 'flowers' | 'leaves' | 'paper' | 'ribbon';
type Tone = 'en' | 'hi';

const TABS: { id: Tab; label: string }[] = [
    { id: 'flowers', label: 'Flowers' },
    { id: 'leaves', label: 'Leaves' },
    { id: 'paper', label: 'Paper' },
    { id: 'ribbon', label: 'Ribbon' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function freeSpot(stems: Stem[]) {
    const candidates: { x: number; y: number }[] = [{ x: 150, y: 140 }];
    for (let ring = 0; ring < 4; ring += 1) {
        for (let i = 0; i < 10; i += 1) {
            const angle = (i / 10) * Math.PI * 2 + ring * 0.5;
            candidates.push({
                x: 150 + Math.cos(angle) * (30 + ring * 26),
                y: 138 + Math.sin(angle) * (24 + ring * 18),
            });
        }
    }
    let best = candidates[0];
    let bestDistance = -1;
    candidates.forEach((candidate) => {
        const distance = stems.reduce((min, stem) => Math.min(min, Math.hypot(stem.x - candidate.x, stem.y - candidate.y)), 999);
        if (distance > bestDistance) {
            bestDistance = distance;
            best = candidate;
        }
    });
    return { x: clamp(Math.round(best.x), 50, 250), y: clamp(Math.round(best.y), 70, 200) };
}

function MiniFlower({ id }: { id: string }) {
    return (
        <svg viewBox="-30 -46 60 52" aria-hidden="true" className="bq-mini">
            <FlowerHead spec={byId(id)} />
        </svg>
    );
}

function surpriseBouquet(): { stems: Stem[]; paper: string; ribbon: string } {
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
    const next: Stem[] = [];
    const flowers = FLOWERS.filter((flower) => flower.id !== '');
    for (let i = 0; i < 6; i += 1) {
        const flower = pick(flowers);
        const spot = freeSpot(next);
        next.push({ f: flower.id, x: spot.x, y: spot.y, s: 0.92 + Math.random() * 0.18, r: Math.round((Math.random() - 0.5) * 16) });
    }
    for (let i = 0; i < 3; i += 1) {
        const leaf = pick(FOLIAGE);
        const spot = freeSpot(next);
        next.push({ f: leaf.id, x: spot.x, y: spot.y + 18, s: 0.9 + Math.random() * 0.14, r: Math.round((Math.random() - 0.5) * 24) });
    }
    return { stems: next, paper: pick(PAPERS).id, ribbon: pick(RIBBONS).id };
}

export function Builder() {
    const preset = React.useMemo(() => occasionFromHash(), []);
    const [stems, setStems] = React.useState<Stem[]>(preset ? preset.stems : STARTER);
    const [arr, setArr] = React.useState<string>(arrangementForOccasion(preset?.id).id);
    const [lines, setLines] = React.useState<string[]>(['', '', '']);
    const [openSpot, setOpenSpot] = React.useState<number | null>(null);
    const [paper, setPaper] = React.useState(preset ? preset.paper : 'cream');
    const [ribbon, setRibbon] = React.useState(preset ? preset.ribbon : 'ruby');
    const [to, setTo] = React.useState('');
    const [from, setFrom] = React.useState('');
    const [msg, setMsg] = React.useState(preset?.msg ?? '');
    const occ = preset ? preset.id : '';
    const [cap, setCap] = React.useState('');
    const [photo, setPhoto] = React.useState('');
    const [tab, setTab] = React.useState<Tab>('flowers');
    const [selected, setSelected] = React.useState<number | null>(null);
    const [link, setLink] = React.useState<string | null>(null);
    const [short, setShort] = React.useState<string | null>(null);
    const [shortState, setShortState] = React.useState<'idle' | 'busy' | 'ok' | 'fail'>('idle');
    const linkRef = React.useRef<string | null>(null);
    const clearLink = () => {
        linkRef.current = null;
        setLink(null);
        setShort(null);
        setShortState('idle');
    };
    const [note, setNote] = React.useState('');
    const [preview, setPreview] = React.useState(false);
    const [photoBusy, setPhotoBusy] = React.useState(false);
    const [photoPreview, setPhotoPreview] = React.useState('');
    const previewUrl = React.useRef('');
    const showPhoto = (url: string) => {
        if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
        previewUrl.current = url.startsWith('blob:') ? url : '';
        setPhotoPreview(url);
    };
    React.useEffect(
        () => () => {
            if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
        },
        [],
    );
    const [tone, setTone] = React.useState<Tone>('en');
    const shareRef = React.useRef<HTMLElement | null>(null);

    const selectedArrangement = arrangementForOccasion(arr);
    const bouquet: BouquetData = { v: 1, to, from, msg, paper, ribbon, stems, cap, photo, occ, arr, lines };

    const addFlower = (id: string) => {
        if (stems.length >= LIMITS.stems) {
            setNote(`A bouquet holds ${LIMITS.stems} stems. Take one out to add another.`);
            return;
        }
        const spot = freeSpot(stems);
        setStems([...stems, { f: id, x: spot.x, y: spot.y, r: Math.round(Math.random() * 24 - 12), s: 0.95 }]);
        setNote('');
        clearLink();
    };

    const moveStem = (index: number, x: number, y: number) => {
        setStems((current) => current.map((stem, i) => (i === index ? { ...stem, x, y } : stem)));
        clearLink();
    };

    const removeSelected = () => {
        if (selected === null) return;
        setStems(stems.filter((_, i) => i !== selected));
        setSelected(null);
        clearLink();
    };

    const takePhoto = async (file: File | null) => {
        if (!file) return;
        setNote('');
        // show the picked photo straight away, before any decoding work
        showPhoto(URL.createObjectURL(file));
        setPhotoBusy(true);
        try {
            const prepared = await preparePhoto(file, LIMITS.photoChars);
            if (prepared.chars > LIMITS.photoChars) {
                setPhoto('');
                showPhoto('');
                setNote(
                    'That photo is too big to travel inside a link, even shrunk. Try a smaller photo, or send the bouquet without one.',
                );
                return;
            }
            setPhoto(prepared.dataUrl);
            showPhoto(prepared.dataUrl);
            clearLink();
        } catch (error) {
            setPhoto('');
            showPhoto('');
            setNote(error instanceof Error && error.message ? error.message : 'The photo could not be prepared.');
        } finally {
            setPhotoBusy(false);
        }
    };

    const makeLink = async () => {
        if (!lines.some((line) => line.trim())) {
            setNote('Write a line on at least one bloom first.');
            setOpenSpot(0);
            return;
        }
        const url = giftUrl(bouquet);
        linkRef.current = url;
        setLink(url);
        setNote('');
        setShort(null);
        setShortState('busy');
        window.setTimeout(() => {
            shareRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
        const made = await shorten(url);
        if (linkRef.current !== url) return;
        if (made) {
            setShort(made);
            setShortState('ok');
        } else {
            setShortState('fail');
        }
    };

    const selectedStem = selected !== null ? stems[selected] : null;

    const primary = short ?? link;

    const message = React.useMemo(() => {
        const name = to.trim();
        const opener = name ? `${name}, ` : '';
        if (tone === 'hi') {
            return `${opener}tumhare liye ek bouquet banaya hai. Kholna 🌸\n${primary ?? ''}`.trim();
        }
        return `${opener}I made you something. Open it 🌸\n${primary ?? ''}`.trim();
    }, [tone, to, primary]);

    const shownMessage = primary ? message.replace(primary, `${primary.slice(0, 46)}…${primary.slice(-6)}`) : message;

    if (preview) {
        return <Gift bouquet={bouquet} preview onExit={() => setPreview(false)} />;
    }

    return (
        <div className="bq-app">
            <header className="bq-header">
                <h1 className="bq-title">Make one. Send it as a link.</h1>
                <p className="bq-sub">
                    Choose the bouquet, then tap its blooms and leave a line in each one. She opens the same bouquet and
                    finds them where you left them.
                </p>
            </header>

            <div className="bq-work">
                <div className="bq-col-left">
                    <div className="bq-pick" role="group" aria-label="Choose the bouquet">
                        {ARRANGEMENTS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`bq-pick-card${arr === item.id ? ' is-on' : ''}`}
                                aria-pressed={arr === item.id}
                                onClick={() => {
                                    setArr(item.id);
                                    setOpenSpot(null);
                                    clearLink();
                                }}
                            >
                                <img src={item.photo} alt="" />
                                <span className="bq-pick-name">{item.name}</span>
                            </button>
                        ))}
                    </div>

                    <div className="bq-stage bq-stage-photo">
                        <img className="bq-photo" src={selectedArrangement.photo} alt={selectedArrangement.name} />
                        {selectedArrangement.spots.map((spot, index) => (
                            <button
                                key={index}
                                type="button"
                                className={`bq-spot${lines[index] && lines[index].trim() ? ' is-on' : ''}${openSpot === index ? ' is-open' : ''}`}
                                style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
                                aria-label={`Bloom ${index + 1}`}
                                onClick={() => setOpenSpot(openSpot === index ? null : index)}
                            >
                                <span className="bq-spot-dot" />
                            </button>
                        ))}
                    </div>

                    <p className="bq-summary">
                        <b>
                            {lines.filter((line) => line.trim()).length} of {selectedArrangement.spots.length} blooms
                        </b>
                        <span>·</span>
                        carrying a line
                    </p>

                    {openSpot !== null ? (
                        <div className="bq-bloom">
                            <label className="bq-field">
                                <span className="bq-label">
                                    Bloom {openSpot + 1} <em>{lines[openSpot].length}/{LIMITS.line}</em>
                                </span>
                                <input
                                    className="bq-input"
                                    value={lines[openSpot]}
                                    maxLength={LIMITS.line}
                                    placeholder="A line she finds when she taps this flower"
                                    onChange={(event) => {
                                        const next = [...lines];
                                        next[openSpot] = event.target.value;
                                        setLines(next);
                                        clearLink();
                                    }}
                                />
                            </label>
                            <div className="bq-stage-actions">
                                <button
                                    type="button"
                                    className="bq-mini-btn"
                                    onClick={() => {
                                        const next = [...lines];
                                        next[openSpot] = '';
                                        setLines(next);
                                        clearLink();
                                    }}
                                >
                                    Clear
                                </button>
                                <button type="button" className="bq-mini-btn bq-mini-btn--accent" onClick={() => setOpenSpot(null)}>
                                    Done
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="bq-hint">Tap a dot on the bouquet to leave a line in that flower.</p>
                    )}
                </div>

                <div className="bq-col-right">
                    <section className="bq-card-section">
                        <h2 className="bq-h2">The card</h2>
                        <div className="bq-names">
                            <label className="bq-field">
                                <span className="bq-label">For</span>
                                <input
                                    className="bq-input"
                                    value={to}
                                    maxLength={LIMITS.name}
                                    placeholder="Her name"
                                    onChange={(event) => {
                                        setTo(event.target.value);
                                        clearLink();
                                    }}
                                />
                            </label>
                            <label className="bq-field">
                                <span className="bq-label">From</span>
                                <input
                                    className="bq-input"
                                    value={from}
                                    maxLength={LIMITS.name}
                                    placeholder="Your name"
                                    onChange={(event) => {
                                        setFrom(event.target.value);
                                        clearLink();
                                    }}
                                />
                            </label>
                        </div>

                        <label className="bq-field">
                            <span className="bq-label">
                                The letter underneath <em>{msg.length}/{LIMITS.msg}</em>
                            </span>
                            <textarea
                                className="bq-input bq-textarea"
                                value={msg}
                                maxLength={LIMITS.msg}
                                rows={4}
                                placeholder="The whole letter, if you want one. She reads it at the end, under the bouquet."
                                onChange={(event) => {
                                    setMsg(event.target.value);
                                    clearLink();
                                }}
                            />
                        </label>

                        <div className="bq-photo-row">
                            <label className="bq-photo-add">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        const picked = event.target.files?.[0] ?? null;
                                        // let the same photo be picked again after a failure
                                        event.target.value = '';
                                        void takePhoto(picked);
                                    }}
                                />
                                <span>{photoBusy ? 'Fitting the photo…' : photo ? 'Change the photo' : 'Add a photo'}</span>
                            </label>
                            {photo || photoPreview ? (
                                <button
                                    type="button"
                                    className="bq-mini-btn"
                                    onClick={() => {
                                        setPhoto('');
                                        showPhoto('');
                                        setNote('');
                                        clearLink();
                                    }}
                                >
                                    Remove
                                </button>
                            ) : null}
                        </div>
                        {photo || photoPreview ? (
                            <div className={`bq-photo-preview${photoBusy ? ' is-busy' : ''}`}>
                                <img src={photoPreview || photo} alt="The photo that will sit in the bouquet" />
                                <input
                                    className="bq-input"
                                    value={cap}
                                    maxLength={LIMITS.caption}
                                    placeholder="A line under the photo"
                                    onChange={(event) => {
                                        setCap(event.target.value);
                                        clearLink();
                                    }}
                                />
                            </div>
                        ) : (
                            <p className="bq-fine">
                                Optional. A photo is squeezed to fit inside the link, so it stays small, about the size of
                                an instant photo. Leave it out for a shorter link.
                            </p>
                        )}
                    </section>

                    <section className="bq-share" ref={shareRef}>
                        <h2 className="bq-h2">The link</h2>
                        <p className="bq-fine">
                            One link holds the whole bouquet: flowers, paper, ribbon, names, note and photo. No account,
                            nothing to install, and it never expires.
                        </p>
                        <div className="bq-share-actions">
                            <button type="button" className="bq-cta" onClick={makeLink}>
                                Make the link
                            </button>
                            <button type="button" className="bq-mini-btn" onClick={() => setPreview(true)}>
                                See how it opens
                            </button>
                        </div>

                        {link ? (
                            <div className="bq-link-box">
                                <div className="bq-link-head">
                                    <span>{short ? 'Your short link' : 'Your link'}</span>
                                    <span className="bq-link-size">{primary ? `${primary.length} characters` : ''}</span>
                                </div>
                                <p className="bq-link">{primary}</p>
                                <div className="bq-link-actions">
                                    <CopyButton text={primary ?? ''} label="Copy the link" />
                                    {shortState === 'busy' ? <span className="bq-link-hint">Making a short link…</span> : null}
                                </div>
                                {shortState === 'fail' ? (
                                    <p className="bq-fine">
                                        A short link could not be made from this page, so this is the full link. It
                                        opens exactly the same.{' '}
                                        <a
                                            className="bq-fine-link"
                                            href={`https://is.gd/create.php?format=simple&url=${encodeURIComponent(link ?? '')}`}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Make a short link in another tab
                                        </a>
                                    </p>
                                ) : null}
                                {short ? (
                                    <details className="bq-full-link">
                                        <summary>The full link</summary>
                                        <p className="bq-link">{link}</p>
                                        <div className="bq-link-actions">
                                            <CopyButton text={link} label="Copy the full link" />
                                        </div>
                                    </details>
                                ) : null}

                                <div className="bq-msg">
                                    <div className="bq-msg-head">
                                        <span>A line to send with it</span>
                                        <div className="bq-tone">
                                            <button
                                                type="button"
                                                className={tone === 'en' ? 'is-on' : ''}
                                                onClick={() => setTone('en')}
                                            >
                                                English
                                            </button>
                                            <button
                                                type="button"
                                                className={tone === 'hi' ? 'is-on' : ''}
                                                onClick={() => setTone('hi')}
                                            >
                                                Hinglish
                                            </button>
                                        </div>
                                    </div>
                                    <p className="bq-msg-text">{shownMessage}</p>
                                    <div className="bq-link-actions">
                                        <CopyButton text={message} label="Copy the message with the link" />
                                        {primary && primary.length < 2000 ? (
                                            <a
                                                className="bq-mini-btn"
                                                href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Send on WhatsApp
                                            </a>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        {note ? <p className="bq-note">{note}</p> : null}
                    </section>
                </div>
            </div>

        </div>
    );
}
