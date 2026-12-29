import React from 'react';
import { CopyButton } from '@instinct/files';
import { Bouquet } from '../bouquet/Bouquet';
import { FLOWERS, FOLIAGE, PAPERS, RIBBONS, STARTER, byId } from '../bouquet/catalog';
import { FlowerHead } from '../bouquet/Flower';
import { LIMITS, giftUrl } from '../lib/payload';
import { occasionFromHash } from '../landing/occasions';
import type { Bouquet as BouquetData, Stem } from '../lib/payload';
import { preparePhoto } from '../lib/photo';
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

export function Builder() {
    const preset = React.useMemo(() => occasionFromHash(), []);
    const [stems, setStems] = React.useState<Stem[]>(preset ? preset.stems : STARTER);
    const [paper, setPaper] = React.useState(preset ? preset.paper : 'cream');
    const [ribbon, setRibbon] = React.useState(preset ? preset.ribbon : 'ruby');
    const [to, setTo] = React.useState('');
    const [from, setFrom] = React.useState('');
    const [msg, setMsg] = React.useState('');
    const [cap, setCap] = React.useState('');
    const [photo, setPhoto] = React.useState('');
    const [tab, setTab] = React.useState<Tab>('flowers');
    const [selected, setSelected] = React.useState<number | null>(null);
    const [link, setLink] = React.useState<string | null>(null);
    const [note, setNote] = React.useState('');
    const [preview, setPreview] = React.useState(false);
    const [photoBusy, setPhotoBusy] = React.useState(false);
    const [tone, setTone] = React.useState<Tone>('en');
    const shareRef = React.useRef<HTMLElement | null>(null);

    const bouquet: BouquetData = { v: 1, to, from, msg, paper, ribbon, stems, cap, photo };

    const addFlower = (id: string) => {
        if (stems.length >= LIMITS.stems) {
            setNote(`A bouquet holds ${LIMITS.stems} stems. Take one out to add another.`);
            return;
        }
        const spot = freeSpot(stems);
        setStems([...stems, { f: id, x: spot.x, y: spot.y, r: Math.round(Math.random() * 24 - 12), s: 0.95 }]);
        setNote('');
        setLink(null);
    };

    const moveStem = (index: number, x: number, y: number) => {
        setStems((current) => current.map((stem, i) => (i === index ? { ...stem, x, y } : stem)));
        setLink(null);
    };

    const removeSelected = () => {
        if (selected === null) return;
        setStems(stems.filter((_, i) => i !== selected));
        setSelected(null);
        setLink(null);
    };

    const takePhoto = async (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setNote('That file is not an image.');
            return;
        }
        setPhotoBusy(true);
        setNote('');
        try {
            const prepared = await preparePhoto(file, LIMITS.photoChars);
            setPhoto(prepared.dataUrl);
            setLink(null);
            if (prepared.chars > LIMITS.photoChars) {
                setNote('That photo could not be squeezed small enough for a link. Try a simpler one, or send without it.');
            }
        } catch (error) {
            setNote(error instanceof Error ? error.message : 'The photo could not be prepared.');
        } finally {
            setPhotoBusy(false);
        }
    };

    const makeLink = () => {
        if (stems.length === 0) {
            setNote('Add at least one flower first.');
            return;
        }
        const url = giftUrl(bouquet);
        setLink(url);
        setNote('');
        window.setTimeout(() => {
            shareRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
    };

    const selectedStem = selected !== null ? stems[selected] : null;

    const message = React.useMemo(() => {
        const name = to.trim();
        const opener = name ? `${name}, ` : '';
        if (tone === 'hi') {
            return `${opener}tumhare liye ek bouquet banaya hai. Kholna 🌸\n${link ?? ''}`.trim();
        }
        return `${opener}I made you something. Open it 🌸\n${link ?? ''}`.trim();
    }, [tone, to, link]);

    const shownMessage = link ? message.replace(link, `${link.slice(0, 46)}…${link.slice(-6)}`) : message;

    if (preview) {
        return <Gift bouquet={bouquet} preview onExit={() => setPreview(false)} />;
    }

    return (
        <div className="bq-app">
            <header className="bq-header">
                <h1 className="bq-title">Make one. Send it as a link.</h1>
                <p className="bq-sub">
                    Pick the flowers, wrap them, write the note. She taps the link and the bouquet opens flower by flower.
                </p>
            </header>

            <div className="bq-work">
                <div className="bq-col-left">
                    <div className="bq-stage">
                        <Bouquet
                            stems={stems}
                            paper={paper}
                            ribbon={ribbon}
                            interactive
                            selected={selected}
                            onMove={moveStem}
                            onSelect={setSelected}
                        />
                        {stems.length === 0 ? <p className="bq-empty">An empty bouquet. Tap a flower below to start.</p> : null}
                    </div>

                    <div className="bq-stage-tools">
                        <p className="bq-hint">
                            {selectedStem
                                ? `${byId(selectedStem.f).name} picked. Drag it, or take it out.`
                                : 'Drag a flower to move it, tap to pick it.'}
                        </p>
                        <div className="bq-stage-actions">
                            {selectedStem ? (
                                <button type="button" className="bq-mini-btn" onClick={removeSelected}>
                                    Take it out
                                </button>
                            ) : null}
                            <button
                                type="button"
                                className="bq-mini-btn"
                                onClick={() => {
                                    setStems(STARTER);
                                    setSelected(null);
                                    setLink(null);
                                }}
                            >
                                Start over
                            </button>
                        </div>
                    </div>

                    <nav className="bq-tabs" role="tablist" aria-label="Bouquet parts">
                        {TABS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                role="tab"
                                aria-selected={tab === item.id}
                                className={`bq-tab${tab === item.id ? ' is-on' : ''}`}
                                onClick={() => setTab(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <section className="bq-panel">
                        {tab === 'flowers' || tab === 'leaves' ? (
                            <div className="bq-chips">
                                {(tab === 'flowers' ? FLOWERS : FOLIAGE).map((flower) => (
                                    <button key={flower.id} type="button" className="bq-chip" onClick={() => addFlower(flower.id)}>
                                        <span className="bq-chip-art" style={{ background: `${flower.b}33` }}>
                                            <MiniFlower id={flower.id} />
                                        </span>
                                        <span className="bq-chip-label">{flower.name}</span>
                                    </button>
                                ))}
                            </div>
                        ) : null}

                        {tab === 'paper' ? (
                            <div className="bq-swatches">
                                {PAPERS.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className={`bq-swatch${paper === item.id ? ' is-on' : ''}`}
                                        aria-pressed={paper === item.id}
                                        onClick={() => {
                                            setPaper(item.id);
                                            setLink(null);
                                        }}
                                    >
                                        <span
                                            className="bq-swatch-dot"
                                            style={{ background: `linear-gradient(150deg, ${item.a}, ${item.b})`, borderColor: item.edge }}
                                        />
                                        <span className="bq-swatch-label">{item.name}</span>
                                    </button>
                                ))}
                            </div>
                        ) : null}

                        {tab === 'ribbon' ? (
                            <div className="bq-swatches">
                                {RIBBONS.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className={`bq-swatch${ribbon === item.id ? ' is-on' : ''}`}
                                        aria-pressed={ribbon === item.id}
                                        onClick={() => {
                                            setRibbon(item.id);
                                            setLink(null);
                                        }}
                                    >
                                        <span className="bq-swatch-dot is-ribbon" style={{ background: `linear-gradient(150deg, ${item.b}, ${item.a})` }} />
                                        <span className="bq-swatch-label">{item.name}</span>
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </section>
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
                                        setLink(null);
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
                                        setLink(null);
                                    }}
                                />
                            </label>
                        </div>

                        <label className="bq-field">
                            <span className="bq-label">
                                Your note <em>{msg.length}/{LIMITS.msg}</em>
                            </span>
                            <textarea
                                className="bq-input bq-textarea"
                                value={msg}
                                maxLength={LIMITS.msg}
                                rows={4}
                                placeholder="Write what you want her to read when the bouquet opens."
                                onChange={(event) => {
                                    setMsg(event.target.value);
                                    setLink(null);
                                }}
                            />
                        </label>

                        <div className="bq-photo-row">
                            <label className="bq-photo-add">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        void takePhoto(event.target.files?.[0] ?? null);
                                    }}
                                />
                                <span>{photoBusy ? 'Fitting the photo…' : photo ? 'Change the photo' : 'Add a photo'}</span>
                            </label>
                            {photo ? (
                                <button
                                    type="button"
                                    className="bq-mini-btn"
                                    onClick={() => {
                                        setPhoto('');
                                        setLink(null);
                                    }}
                                >
                                    Remove
                                </button>
                            ) : null}
                        </div>
                        {photo ? (
                            <div className="bq-photo-preview">
                                <img src={photo} alt="The photo that will sit in the bouquet" />
                                <input
                                    className="bq-input"
                                    value={cap}
                                    maxLength={LIMITS.caption}
                                    placeholder="A line under the photo"
                                    onChange={(event) => {
                                        setCap(event.target.value);
                                        setLink(null);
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
                                    <span>Your link</span>
                                    <span className="bq-link-size">{(link.length / 1024).toFixed(1)} KB</span>
                                </div>
                                <p className="bq-link">{link}</p>
                                <div className="bq-link-actions">
                                    <CopyButton text={link} label="Copy the link" />
                                </div>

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
                                        {link.length < 2000 ? (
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
