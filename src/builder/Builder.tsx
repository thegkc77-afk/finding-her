import React from 'react';
import { CopyButton } from '@instinct/files';
import { Bouquet } from '../bouquet/Bouquet';
import { Bloom, PaletteDefs, Spray } from '../bouquet/Bloom';
import {
    COLOURS,
    FLOWER_TYPES,
    RIBBONS,
    SHOWCASE,
    VESSELS,
    colourById,
    flowerById,
    foliageById,
    isFoliage,
    type Item,
} from '../bouquet/palette';
import { GREEN_SETS, arrange, greenSetOf, surprise } from '../bouquet/arrange';
import { LIMITS, giftUrl, type Bouquet as BouquetData, type Stem } from '../lib/payload';
import { preparePhoto } from '../lib/photo';
import { shorten } from '../lib/short';
import { SONG_LIMITS, cleanSong, clock, parseClock, parseSongId, songEmbed, songThumb, songTitle, type Song } from '../lib/song';
import { Gift } from '../gift/Gift';
import { bloomLayer, SPRAY_PHOTOS } from '../bouquet/photos';

type Tone = 'en' | 'hi';
type View = 'bouquet' | 'card';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function occasionFromHash(): string {
    if (typeof window === 'undefined') return '';
    const match = /[?&]o=([a-z0-9-]+)/i.exec(decodeURIComponent(window.location.hash || ''));
    return match ? match[1] : '';
}

function itemName(item: { f: string; colour: string }): string {
    if (isFoliage(item.f)) return foliageById(item.f).name;
    return `${colourById(item.colour).name} ${flowerById(item.f).name.toLowerCase()}`;
}

const toStem = (item: Item): Stem => ({ ...item });

function MiniFlower({ id, colour }: { id: string; colour: string }) {
    const layer = bloomLayer(id, colour);
    if (layer) return <img src={layer.shot.src} alt="" className="bq-mini" loading="lazy" />;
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
    const shot = SPRAY_PHOTOS[id];
    if (shot) return <img src={shot.src} alt="" className="bq-mini" loading="lazy" />;
    return (
        <svg viewBox="-32 -32 64 64" aria-hidden="true" className="bq-mini">
            <PaletteDefs />
            <g transform="translate(0 10) scale(0.58)">
                <Spray type={id} colour="green" rad={foliageById(id).rad} />
            </g>
        </svg>
    );
}

/** The colour a flower is added in: the one on the colour row, if the flower has it. */
function colourFor(id: string, wanted: string): string {
    const type = flowerById(id);
    return type.colours.includes(wanted) ? wanted : type.colours[0];
}

export function Builder() {
    const occ = React.useMemo(() => occasionFromHash(), []);
    const [stems, setStems] = React.useState<Stem[]>(() => arrange(SHOWCASE.items.map(toStem), 0));
    const [pose, setPose] = React.useState(0);
    const [paper, setPaper] = React.useState<string>(SHOWCASE.vessel);
    const [ribbon, setRibbon] = React.useState<string>(SHOWCASE.ribbon);
    const [colour, setColour] = React.useState<string>('red');
    const [to, setTo] = React.useState('');
    const [from, setFrom] = React.useState('');
    const [msg, setMsg] = React.useState('');
    const [cap, setCap] = React.useState('');
    const [photo, setPhoto] = React.useState('');
    const [view, setView] = React.useState<View>('bouquet');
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
    const [song, setSong] = React.useState<Song | null>(null);
    const [songLink, setSongLink] = React.useState('');
    const [songName, setSongName] = React.useState('');
    const [songBusy, setSongBusy] = React.useState(false);
    const [songErr, setSongErr] = React.useState('');
    const [sliceStart, setSliceStart] = React.useState('0:00');
    const [sliceEnd, setSliceEnd] = React.useState('0:30');
    const [audition, setAudition] = React.useState(0);
    const [tone, setTone] = React.useState<Tone>('en');
    const shareRef = React.useRef<HTMLElement | null>(null);

    const bouquet: BouquetData = { v: 1, to, from, msg, vessel: paper, ribbon, stems, cap, photo, occ, song: song ?? undefined };

    const blooms = stems.filter((stem) => !isFoliage(stem.f));
    const greens = stems.filter((stem) => isFoliage(stem.f));
    const greenSet = greenSetOf(stems);

    const commit = (next: Item[]) => {
        setStems(arrange(next, pose));
        clearLink();
        setNote('');
    };

    const addFlower = (id: string) => {
        if (stems.length >= LIMITS.stems) {
            setNote(`A bouquet holds ${LIMITS.stems} stems. Take one out to add another.`);
            return;
        }
        setSelected(null);
        commit([...stems, { f: id, colour: colourFor(id, colour), x: 0, y: 0, r: 0, s: 1 }]);
    };

    const removeFlower = (id: string) => {
        const at = [...stems].map((stem) => stem.f).lastIndexOf(id);
        if (at === -1) return;
        setSelected(null);
        commit(stems.filter((_, i) => i !== at));
    };

    const setGreens = (id: string) => {
        const set = GREEN_SETS.find((option) => option.id === id);
        if (!set) return;
        setSelected(null);
        commit([...set.stems.map((f) => ({ f, colour: 'green', x: 0, y: 0, r: 0, s: 1 })), ...blooms]);
    };

    const rearrange = () => {
        const next = (pose + 1) % 12;
        setPose(next);
        setStems(arrange(stems, next));
        setSelected(null);
        clearLink();
    };

    const clearAll = () => {
        setStems([]);
        setSelected(null);
        setPose(0);
        clearLink();
        setNote('An empty bunch. Tap a flower to start again.');
    };

    const surpriseMe = () => {
        const made = surprise();
        setStems(made.items);
        setPose(made.pose);
        setSelected(null);
        setNote('');
        clearLink();
    };

    const recolour = (index: number, next: string) => {
        setStems((current) => current.map((stem, i) => (i === index ? { ...stem, colour: next } : stem)));
        clearLink();
    };

    const setLine = (index: number, line: string) => {
        setStems((current) => current.map((stem, i) => (i === index ? { ...stem, line } : stem)));
        clearLink();
    };

    const takePhoto = async (file: File | null) => {
        if (!file) return;
        setNote('');
        showPhoto(URL.createObjectURL(file));
        setPhotoBusy(true);
        try {
            const prepared = await preparePhoto(file, LIMITS.photoChars);
            if (prepared.chars > LIMITS.photoChars) {
                setPhoto('');
                showPhoto('');
                setNote('That photo is too big to travel inside a link, even shrunk. Try a smaller photo, or send the bouquet without one.');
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

    const takeSongLink = async (text: string) => {
        setSongLink(text);
        setSongErr('');
        setAudition(0);
        const id = parseSongId(text);
        if (!id) {
            setSong(null);
            setSongName('');
            if (text.trim()) setSongErr('That is not a YouTube link. Copy the link from the video and paste it here.');
            return;
        }
        const start = parseClock(sliceStart) ?? SONG_LIMITS.defaultStart;
        const end = parseClock(sliceEnd) ?? SONG_LIMITS.defaultEnd;
        setSong(cleanSong({ v: id, s: start, e: end }));
        clearLink();
        setSongBusy(true);
        setSongName('');
        const title = await songTitle(id);
        setSongBusy(false);
        setSongName(title);
    };

    const takeSlice = (which: 's' | 'e', text: string) => {
        if (which === 's') setSliceStart(text);
        else setSliceEnd(text);
        if (!song) return;
        const start = which === 's' ? parseClock(text) : parseClock(sliceStart);
        const end = which === 'e' ? parseClock(text) : parseClock(sliceEnd);
        if (start === null || end === null) return;
        setSong(cleanSong({ v: song.v, s: start, e: end }));
        setAudition(0);
        clearLink();
    };

    const nudgeSlice = (which: 's' | 'e', by: number) => {
        if (!song) return;
        const next = which === 's' ? Math.max(0, song.s + by) : Math.max(0, song.e + by);
        if (which === 's') setSliceStart(clock(next));
        else setSliceEnd(clock(next));
        setSong(cleanSong({ v: song.v, s: which === 's' ? next : song.s, e: which === 'e' ? next : song.e }));
        setAudition(0);
        clearLink();
    };

    const dropSong = () => {
        setSong(null);
        setSongLink('');
        setSongName('');
        setSongErr('');
        setAudition(0);
        setSliceStart('0:00');
        setSliceEnd('0:30');
        clearLink();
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
    const wrapName = VESSELS.find((item) => item.id === paper)?.name ?? 'Kraft wrap';

    if (preview) {
        return <Gift bouquet={bouquet} preview onExit={() => setPreview(false)} />;
    }

    const stepNo = (n: number) => <span className="bq-step-no">{n}</span>;

    return (
        <div className="bq-app">
            <header className="bq-header">
                <h1 className="bq-title">Make one. Send it as a link.</h1>
                <p className="bq-sub">
                    Pick the flowers, wrap them, write the note. She taps the link and the bouquet opens flower by flower.
                </p>
            </header>

            <div className="bq-studio">
                <aside className="bq-preview">
                    <p className="bq-preview-eyebrow">
                        <span className="bq-preview-your">Your bouquet</span>
                        <span className="bq-preview-meta">
                            {stems.length} {stems.length === 1 ? 'stem' : 'stems'} · {wrapName}
                        </span>
                    </p>

                    <div className="bq-stage">
                        {view === 'bouquet' ? (
                            <Bouquet
                                comp={{ vessel: paper, ribbon, items: stems.map(toStem) }}
                                showDots
                                selected={selected}
                                onSelect={(index) => setSelected(index === selected ? null : index)}
                            />
                        ) : (
                            <div className="bq-cardview">
                                <p className="bq-cardview-to">For {to.trim() || 'her'}</p>
                                <p className="bq-cardview-msg">{msg.trim() || 'Your note will sit here, in her hand.'}</p>
                                <p className="bq-cardview-from">— {from.trim() || 'you'}</p>
                            </div>
                        )}
                        {stems.length === 0 ? <p className="bq-empty">An empty bunch. Tap a flower below to start.</p> : null}
                    </div>

                    <div className="bq-preview-foot">
                        <div className="bq-viewtabs" role="tablist" aria-label="What the preview shows">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={view === 'bouquet'}
                                className={view === 'bouquet' ? 'is-on' : ''}
                                onClick={() => setView('bouquet')}
                            >
                                Bouquet
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={view === 'card'}
                                className={view === 'card' ? 'is-on' : ''}
                                onClick={() => setView('card')}
                            >
                                Card
                            </button>
                        </div>
                        <div className="bq-preview-tools">
                            <button type="button" className="bq-text-btn" onClick={rearrange}>
                                Rearrange
                            </button>
                            <button type="button" className="bq-text-btn" onClick={clearAll}>
                                Clear
                            </button>
                        </div>
                    </div>

                    {selectedStem && !isFoliage(selectedStem.f) ? (
                        <div className="bq-line-editor">
                            <p className="bq-line-head">
                                A line on the {itemName(selectedStem)}
                                <button type="button" className="bq-text-btn" onClick={() => setSelected(null)}>
                                    Done
                                </button>
                            </p>
                            <input
                                className="bq-input"
                                value={selectedStem.line ?? ''}
                                maxLength={LIMITS.line}
                                placeholder="She reads this when she taps this flower"
                                onChange={(event) => setLine(selected!, event.target.value)}
                            />
                        </div>
                    ) : (
                        <p className="bq-preview-hint">Tap a flower to leave a line on it. Rearrange re-gathers the bunch without changing what is in it.</p>
                    )}
                </aside>

                <div className="bq-steps">
                    <section className="bq-step">
                        <h2 className="bq-step-head">
                            {stepNo(1)} <span className="bq-step-title">Choose your flowers</span>
                            <span className="bq-step-count">
                                {blooms.length} / {LIMITS.stems}
                            </span>
                        </h2>
                        <p className="bq-step-hint">Tap a flower to add it. Use − to take one out.</p>

                        <div className="bq-presets">
                            <button type="button" className="bq-preset bq-preset--accent" onClick={surpriseMe}>
                                ✦ Surprise me
                            </button>
                            <button type="button" className="bq-preset" onClick={rearrange}>
                                Rearrange
                            </button>
                            <button
                                type="button"
                                className="bq-preset"
                                onClick={() => {
                                    setStems(arrange(SHOWCASE.items.map(toStem), 0));
                                    setPose(0);
                                    setSelected(null);
                                    clearLink();
                                }}
                            >
                                Start over
                            </button>
                        </div>

                        <div className="bq-flowers">
                            {FLOWER_TYPES.map((flower) => {
                                const count = blooms.filter((stem) => stem.f === flower.id).length;
                                return (
                                    <div key={flower.id} className={`bq-flower${count ? ' is-in' : ''}`}>
                                        <button
                                            type="button"
                                            className="bq-flower-add"
                                            aria-label={`Add a ${flower.name.toLowerCase()}`}
                                            onClick={() => addFlower(flower.id)}
                                        >
                                            <MiniFlower id={flower.id} colour={colourFor(flower.id, colour)} />
                                        </button>
                                        <span className="bq-flower-name">{flower.name}</span>
                                        {count ? (
                                            <button
                                                type="button"
                                                className="bq-flower-minus"
                                                aria-label={`Take a ${flower.name.toLowerCase()} out`}
                                                onClick={() => removeFlower(flower.id)}
                                            >
                                                −
                                            </button>
                                        ) : null}
                                        {count ? <span className="bq-flower-count">{count}</span> : null}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="bq-rows">
                            <div className="bq-row">
                                <span className="bq-row-label">Colour</span>
                                <div className="bq-row-items">
                                    {COLOURS.map((swatch) => (
                                        <button
                                            key={swatch.id}
                                            type="button"
                                            className={`bq-dot${colour === swatch.id ? ' is-on' : ''}`}
                                            title={swatch.name}
                                            aria-label={swatch.name}
                                            onClick={() => {
                                                setColour(swatch.id);
                                                if (selectedStem && !isFoliage(selectedStem.f)) recolour(selected!, swatch.id);
                                            }}
                                            style={{
                                                background: `radial-gradient(circle at 32% 28%, ${swatch.b}, ${swatch.a} 55%, ${swatch.c})`,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="bq-row">
                                <span className="bq-row-label">Greens</span>
                                <div className="bq-row-items">
                                    {GREEN_SETS.map((set) => (
                                        <button
                                            key={set.id}
                                            type="button"
                                            className={`bq-thumb${greenSet === set.id ? ' is-on' : ''}`}
                                            aria-label={set.name}
                                            title={set.name}
                                            onClick={() => setGreens(set.id)}
                                        >
                                            {set.id === 'none' ? <span className="bq-thumb-none">–</span> : <MiniSpray id={set.stems[0]} />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bq-row">
                                <span className="bq-row-label">Wrap</span>
                                <div className="bq-row-items">
                                    {VESSELS.map((vessel) => (
                                        <button
                                            key={vessel.id}
                                            type="button"
                                            className={`bq-thumb bq-thumb--vessel${paper === vessel.id ? ' is-on' : ''}`}
                                            aria-label={vessel.name}
                                            title={vessel.name}
                                            onClick={() => {
                                                setPaper(vessel.id);
                                                clearLink();
                                            }}
                                        >
                                            <span
                                                className={`bq-vessel-thumb${vessel.kind === 'vase' ? ' is-vase' : ''}`}
                                                style={{ background: `linear-gradient(150deg, ${vessel.b}, ${vessel.a} 55%, ${vessel.c})` }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bq-row">
                                <span className="bq-row-label">Ribbon</span>
                                <div className="bq-row-items">
                                    {RIBBONS.map((option) => (
                                        <button
                                            key={option.id}
                                            type="button"
                                            className={`bq-dot bq-dot--ribbon${ribbon === option.id ? ' is-on' : ''}`}
                                            title={option.name}
                                            aria-label={option.name}
                                            onClick={() => {
                                                setRibbon(option.id);
                                                clearLink();
                                            }}
                                            style={{ background: `linear-gradient(150deg, ${option.b}, ${option.a} 60%, ${option.c})` }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="bq-step" id="bq-card">
                        <h2 className="bq-step-head">
                            {stepNo(2)} <span className="bq-step-title">Write the card</span>
                        </h2>

                        <div className="bq-names">
                            <label className="bq-field">
                                <span className="bq-label">To</span>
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

                        <div className="bq-song">
                            <label className="bq-field">
                                <span className="bq-label">
                                    A song <em>optional</em>
                                </span>
                                <input
                                    className="bq-input"
                                    value={songLink}
                                    placeholder="Paste a YouTube link"
                                    onChange={(event) => void takeSongLink(event.target.value)}
                                    spellCheck={false}
                                    autoCapitalize="off"
                                    autoCorrect="off"
                                />
                            </label>
                            {songErr ? <p className="bq-fine bq-warn">{songErr}</p> : null}

                            {song ? (
                                <div className="bq-song-body">
                                    <img className="bq-song-thumb" src={songThumb(song.v)} alt="" loading="lazy" />
                                    <div className="bq-song-meta">
                                        <p className="bq-song-name">{songBusy ? 'Looking up the song…' : songName || 'Song ready'}</p>
                                        <div className="bq-trim">
                                            <label className="bq-trim-field">
                                                <span>Starts</span>
                                                <input
                                                    className="bq-input"
                                                    value={sliceStart}
                                                    inputMode="numeric"
                                                    onChange={(event) => takeSlice('s', event.target.value)}
                                                    aria-label="Where the song starts"
                                                />
                                                <span className="bq-trim-step">
                                                    <button type="button" onClick={() => nudgeSlice('s', -5)} aria-label="Five seconds earlier">
                                                        −
                                                    </button>
                                                    <button type="button" onClick={() => nudgeSlice('s', 5)} aria-label="Five seconds later">
                                                        +
                                                    </button>
                                                </span>
                                            </label>
                                            <label className="bq-trim-field">
                                                <span>Ends</span>
                                                <input
                                                    className="bq-input"
                                                    value={sliceEnd}
                                                    inputMode="numeric"
                                                    onChange={(event) => takeSlice('e', event.target.value)}
                                                    aria-label="Where the song stops"
                                                />
                                                <span className="bq-trim-step">
                                                    <button type="button" onClick={() => nudgeSlice('e', -5)} aria-label="Five seconds earlier">
                                                        −
                                                    </button>
                                                    <button type="button" onClick={() => nudgeSlice('e', 5)} aria-label="Five seconds later">
                                                        +
                                                    </button>
                                                </span>
                                            </label>
                                            <span className="bq-trim-len">{clock(song.e - song.s)} of the song</span>
                                        </div>

                                        <div className="bq-song-actions">
                                            <button
                                                type="button"
                                                className={`bq-text-btn${audition ? ' is-on' : ''}`}
                                                onClick={() => setAudition((n) => n + 1)}
                                            >
                                                {audition ? 'Play it again' : 'Play this bit'}
                                            </button>
                                            <button type="button" className="bq-text-btn" onClick={dropSong}>
                                                Remove
                                            </button>
                                        </div>

                                        {audition ? (
                                            <div className="bq-song-player">
                                                <iframe
                                                    key={audition}
                                                    src={songEmbed(song, true)}
                                                    title="The bit of the song you have chosen"
                                                    allow="autoplay; encrypted-media; picture-in-picture"
                                                    allowFullScreen={false}
                                                />
                                            </div>
                                        ) : null}

                                        <p className="bq-fine">
                                            She hears exactly this bit, {clock(song.s)} to {clock(song.e)}, when she opens the bouquet. It
                                            plays from YouTube, so the song itself is never copied.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="bq-fine">
                                    Optional. Paste a link and pick the part she hears — {SONG_LIMITS.minLength} seconds to{' '}
                                    {SONG_LIMITS.maxLength}, not the whole track.
                                </p>
                            )}
                        </div>

                        <div className="bq-photo-row">
                            <label className="bq-photo-add">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        const picked = event.target.files?.[0] ?? null;
                                        event.target.value = '';
                                        void takePhoto(picked);
                                    }}
                                />
                                <span>{photoBusy ? 'Fitting the photo…' : photo ? 'Change the photo' : '+ Add a photo'}</span>
                            </label>
                            {photo || photoPreview ? (
                                <button
                                    type="button"
                                    className="bq-text-btn"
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
                                Optional. A photo is squeezed to fit inside the link, so it stays small, about the size of an
                                instant photo.
                            </p>
                        )}
                    </section>

                    <section className="bq-step" ref={shareRef}>
                        <h2 className="bq-step-head">
                            {stepNo(3)} <span className="bq-step-title">Share it</span>
                            <span className="bq-step-tag">Free</span>
                        </h2>
                        <p className="bq-step-hint">
                            One link holds the whole bouquet: flowers, wrap, ribbon, names, note and photo. No account, nothing
                            to install, and it never expires.
                        </p>

                        <div className="bq-share-actions">
                            <button type="button" className="bq-cta" onClick={makeLink}>
                                Create the link
                            </button>
                            <button type="button" className="bq-text-btn" onClick={() => setPreview(true)}>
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
                                        A short link could not be made from this page, so this is the full link. It opens exactly
                                        the same.{' '}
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
                                            <button type="button" className={tone === 'en' ? 'is-on' : ''} onClick={() => setTone('en')}>
                                                English
                                            </button>
                                            <button type="button" className={tone === 'hi' ? 'is-on' : ''} onClick={() => setTone('hi')}>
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

            <div className="bq-mobile-bar">
                <span className="bq-mobile-count">
                    {stems.length} / {LIMITS.stems}
                    <em>Free</em>
                </span>
                <button
                    type="button"
                    className="bq-mobile-go"
                    onClick={() => document.getElementById('bq-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                    Write the card
                </button>
            </div>
        </div>
    );
}
