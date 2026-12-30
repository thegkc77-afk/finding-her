import React from 'react';
import { CopyButton } from '@instinct/files';
import { Bouquet } from '../bouquet/Bouquet';
import { Bloom, PaletteDefs, Spray } from '../bouquet/Bloom';
import {
    COLOURS,
    FLOWER_TYPES,
    FOLIAGE_TYPES,
    RIBBONS,
    SHOWCASE,
    VESSELS,
    colourById,
    flowerById,
    foliageById,
    isFoliage,
    type Item,
} from '../bouquet/palette';
import { LIMITS, giftUrl, type Bouquet as BouquetData, type Stem } from '../lib/payload';
import { preparePhoto } from '../lib/photo';
import { shorten } from '../lib/short';
import { Gift } from '../gift/Gift';

type Tab = 'flowers' | 'leaves' | 'paper' | 'ribbon';
type Tone = 'en' | 'hi';

const TABS: { id: Tab; label: string }[] = [
    { id: 'flowers', label: 'Flowers' },
    { id: 'leaves', label: 'Leaves' },
    { id: 'paper', label: 'Wrap' },
    { id: 'ribbon', label: 'Ribbon' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function occasionFromHash(): string {
    if (typeof window === 'undefined') return '';
    const match = /[?&]o=([a-z0-9-]+)/i.exec(decodeURIComponent(window.location.hash || ''));
    return match ? match[1] : '';
}

/** Where a new flower lands: the emptiest spot in the bunch, so additions spread out. */
function freeSpot(items: Item[]) {
    const candidates: { x: number; y: number }[] = [{ x: 160, y: 150 }];
    for (let ring = 0; ring < 4; ring += 1) {
        for (let i = 0; i < 10; i += 1) {
            const angle = (i / 10) * Math.PI * 2 + ring * 0.5;
            candidates.push({
                x: 160 + Math.cos(angle) * (34 + ring * 26),
                y: 150 + Math.sin(angle) * (26 + ring * 20),
            });
        }
    }
    let best = candidates[0];
    let bestDistance = -1;
    candidates.forEach((candidate) => {
        const distance = items.reduce((min, item) => Math.min(min, Math.hypot(item.x - candidate.x, item.y - candidate.y)), 999);
        if (distance > bestDistance) {
            bestDistance = distance;
            best = candidate;
        }
    });
    return { x: clamp(Math.round(best.x), 52, 268), y: clamp(Math.round(best.y), 40, 232) };
}

function itemName(item: { f: string; colour: string }): string {
    if (isFoliage(item.f)) return foliageById(item.f).name;
    return `${colourById(item.colour).name} ${flowerById(item.f).name.toLowerCase()}`;
}

const toStem = (item: Item): Stem => ({ ...item });

function MiniFlower({ id, colour }: { id: string; colour: string }) {
    return (
        <svg viewBox="-34 -34 68 68" aria-hidden="true" className="bq-mini">
            <PaletteDefs />
            <g transform="scale(0.58)">
                <Bloom type={id} colour={colour} rad={flowerById(id).rad} />
            </g>
        </svg>
    );
}

function MiniSpray({ id }: { id: string }) {
    return (
        <svg viewBox="-32 -32 64 64" aria-hidden="true" className="bq-mini">
            <PaletteDefs />
            <g transform="translate(0 10) scale(0.58)">
                <Spray type={id} colour="green" rad={foliageById(id).rad} />
            </g>
        </svg>
    );
}

function surpriseBouquet(): Item[] {
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
    const items: Item[] = [];
    for (let i = 0; i < 3; i += 1) {
        const green = pick(FOLIAGE_TYPES);
        const spot = freeSpot(items);
        items.push({ f: green.id, colour: 'green', x: spot.x, y: spot.y + 24, r: i % 2 ? 34 : -34, s: 1.02 });
    }
    for (let i = 0; i < 7; i += 1) {
        const type = pick(FLOWER_TYPES);
        const spot = freeSpot(items);
        items.push({ f: type.id, colour: pick(type.colours), x: spot.x, y: spot.y, r: Math.round((Math.random() - 0.5) * 26), s: 0.9 + Math.random() * 0.2 });
    }
    return items;
}

export function Builder() {
    const occ = React.useMemo(() => occasionFromHash(), []);
    const [stems, setStems] = React.useState<Stem[]>(() => SHOWCASE.items.map(toStem));
    const [paper, setPaper] = React.useState<string>(SHOWCASE.vessel);
    const [ribbon, setRibbon] = React.useState<string>(SHOWCASE.ribbon);
    const [picked, setPicked] = React.useState<string>('rose');
    const [to, setTo] = React.useState('');
    const [from, setFrom] = React.useState('');
    const [msg, setMsg] = React.useState('');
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

    const bouquet: BouquetData = { v: 1, to, from, msg, vessel: paper, ribbon, stems, cap, photo, occ };

    const addFlower = (id: string, colour: string) => {
        if (stems.length >= LIMITS.stems) {
            setNote(`A bouquet holds ${LIMITS.stems} stems. Take one out to add another.`);
            return;
        }
        if (isFoliage(id)) {
            const spot = freeSpot(stems);
            const left = stems.filter((stem) => isFoliage(stem.f)).length % 2 === 0;
            // greenery sits behind the blooms, where a florist puts it
            setStems([{ f: id, colour: 'green', x: spot.x, y: spot.y + 26, r: left ? -34 : 34, s: 1.02 }, ...stems]);
            setNote('');
            clearLink();
            return;
        }
        const spot = freeSpot(stems);
        setStems([...stems, { f: id, colour, x: spot.x, y: spot.y, r: Math.round(Math.random() * 24 - 12), s: 0.96 }]);
        setNote('');
        clearLink();
    };

    const recolour = (index: number, colour: string) => {
        setStems((current) => current.map((stem, i) => (i === index ? { ...stem, colour } : stem)));
        clearLink();
    };

    const setLine = (index: number, line: string) => {
        setStems((current) => current.map((stem, i) => (i === index ? { ...stem, line } : stem)));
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
        if (stems.length === 0) {
            setNote('Add at least one flower first.');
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
                    Pick the flowers, wrap them, write the note. She taps the link and the bouquet opens flower by flower.
                </p>
            </header>

            <div className="bq-work">
                <div className="bq-col-left">
                    <div className="bq-stage">
                        <Bouquet
                            comp={{ vessel: paper, ribbon, items: stems.map(toStem) }}
                            interactive
                            selected={selected}
                            onMove={moveStem}
                            onSelect={setSelected}
                        />
                        {stems.length === 0 ? <p className="bq-empty">An empty bouquet. Tap a flower below to start.</p> : null}
                    </div>

                    <p className="bq-summary">
                        <b>{stems.length} stems</b>
                        <span>·</span>
                        {VESSELS.find((item) => item.id === paper)?.name ?? 'Kraft wrap'}
                        <span>·</span>
                        {RIBBONS.find((item) => item.id === ribbon)?.name ?? 'Ruby'} ribbon
                    </p>

                    <div className="bq-stage-tools">
                        <p className="bq-hint">
                            {selectedStem
                                ? `${itemName(selectedStem)} picked. Drag it, take it out, or leave it a line below.`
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
                                className="bq-mini-btn bq-mini-btn--accent"
                                onClick={() => {
                                    const made = surpriseBouquet();
                                    setStems(made);
                                    setPaper(SHOWCASE.vessel);
                                    setRibbon(SHOWCASE.ribbon);
                                    setSelected(null);
                                    clearLink();
                                }}
                            >
                                Surprise me
                            </button>
                            <button
                                type="button"
                                className="bq-mini-btn"
                                onClick={() => {
                                    setStems(SHOWCASE.items.map(toStem));
                                    setSelected(null);
                                    clearLink();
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
                                {tab === 'flowers'
                                    ? FLOWER_TYPES.map((flower) => (
                                          <button
                                              key={flower.id}
                                              type="button"
                                              className={`bq-chip${picked === flower.id ? ' is-on' : ''}`}
                                              onClick={() => setPicked(flower.id)}
                                          >
                                              <span className="bq-chip-art" style={{ background: `${colourById(flower.colours[0]).b}22` }}>
                                                  <MiniFlower id={flower.id} colour={flower.colours[0]} />
                                                  {stems.filter((stem) => stem.f === flower.id).length > 0 ? (
                                                      <span className="bq-chip-count">{stems.filter((stem) => stem.f === flower.id).length}</span>
                                                  ) : null}
                                              </span>
                                              <span className="bq-chip-label">{flower.name}</span>
                                          </button>
                                      ))
                                    : FOLIAGE_TYPES.map((leaf) => (
                                          <button key={leaf.id} type="button" className="bq-chip" onClick={() => addFlower(leaf.id, 'green')}>
                                              <span className="bq-chip-art" style={{ background: '#8aa88622' }}>
                                                  <MiniSpray id={leaf.id} />
                                                  {stems.filter((stem) => stem.f === leaf.id).length > 0 ? (
                                                      <span className="bq-chip-count">{stems.filter((stem) => stem.f === leaf.id).length}</span>
                                                  ) : null}
                                              </span>
                                              <span className="bq-chip-label">{leaf.name}</span>
                                          </button>
                                      ))}
                            </div>
                        ) : null}

                        {tab === 'flowers' ? (
                            <div className="bq-colour-strip">
                                <p className="bq-colour-hint">
                                    Tap a colour to add a {flowerById(picked).name.toLowerCase()}
                                    {selected !== null && stems[selected] && !isFoliage(stems[selected].f)
                                        ? ', or to recolour the one you picked'
                                        : ''}
                                </p>
                                <div className="bq-colour-row">
                                    {flowerById(picked).colours.map((colour) => (
                                        <button
                                            key={colour}
                                            type="button"
                                            className="bq-colour"
                                            title={colourById(colour).name}
                                            onClick={() => {
                                                if (selected !== null && stems[selected] && !isFoliage(stems[selected].f)) recolour(selected, colour);
                                                else addFlower(picked, colour);
                                            }}
                                            style={{
                                                background: `radial-gradient(circle at 32% 28%, ${colourById(colour).b}, ${colourById(colour).a} 55%, ${colourById(colour).c})`,
                                            }}
                                        >
                                            <span>{colourById(colour).name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {tab === 'paper' ? (
                            <div className="bq-swatches">
                                {VESSELS.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className={`bq-swatch${paper === item.id ? ' is-on' : ''}`}
                                        aria-pressed={paper === item.id}
                                        onClick={() => {
                                            setPaper(item.id);
                                            clearLink();
                                        }}
                                    >
                                        <span
                                            className="bq-swatch-dot"
                                            style={{ background: `linear-gradient(150deg, ${item.b}, ${item.a} 55%, ${item.c})`, borderColor: item.edge }}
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
                                            clearLink();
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
