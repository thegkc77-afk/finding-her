import React from 'react';
import { Bouquet } from '../bouquet/Bouquet';
import { FLOWERS, FOLIAGE, HERO_STEMS, PAPERS, RIBBONS, byId } from '../bouquet/catalog';
import { FlowerHead } from '../bouquet/Flower';
import { Wordmark } from '../brand/Wordmark';
import { Link } from '../lib/router';
import { SAMPLES, sampleHref } from './samples';
import { OCCASIONS } from './occasions';
import { NewYearSection } from './NewYear';
import { Petals } from './Petals';

const STEPS = [
    {
        title: 'Pick the stems',
        body: 'Twenty-one flowers and nine greens, every one drawn by hand. Tap to add, drag a head to place it, then choose the paper and the ribbon.',
    },
    {
        title: 'Write the note',
        body: 'Her name, your name, and the few lines you actually mean. Add a photo if you have one you both like; it sits in the bouquet like an instant photo.',
    },
    {
        title: 'Send the link',
        body: 'One tap makes the link and a line to paste with it. Drop both into WhatsApp or Instagram. That is the whole gift, and it never expires.',
    },
];

const FAQ = [
    {
        q: 'Does she need an account?',
        a: 'No. The link opens in any browser, on any phone. Nothing to install, nothing to sign up for, no app to talk her into.',
    },
    {
        q: 'Does the link expire?',
        a: 'No. The bouquet travels inside the link itself, so there is no file on a server that can be cleaned up or lost. Open it in a year and it still blooms.',
    },
    {
        q: 'What if the note is long?',
        a: 'A longer note makes a longer link: a 74-character note gave a 560-character link. That still fits in a WhatsApp message, and the builder shows the link size as you write.',
    },
    {
        q: 'Can I put a photo in it?',
        a: 'Yes, one photo. It is shrunk to roughly the size of an instant photo so the link stays small, and it opens with the bouquet.',
    },
    {
        q: 'What does she see first?',
        a: 'An envelope with her name on it. She taps it, the flowers bloom one by one, and your letter is underneath with your name at the end.',
    },
    {
        q: 'Is any of it stored?',
        a: 'Nothing. The flowers, the paper, the ribbon, the names, the note and the photo all live in the link. We never see them and have nowhere to keep them.',
    },
];

const POLAROIDS = [
    { caption: 'for you, tonight', stems: SAMPLES[0].bouquet.stems, paper: SAMPLES[0].bouquet.paper, ribbon: SAMPLES[0].bouquet.ribbon },
    { caption: 'the first one', stems: SAMPLES[1].bouquet.stems, paper: SAMPLES[1].bouquet.paper, ribbon: SAMPLES[1].bouquet.ribbon },
    { caption: 'say it softly', stems: HERO_STEMS, paper: 'blush' as const, ribbon: 'ruby' as const },
];

function HeroStage() {
    const [turn, setTurn] = React.useState(0);
    const [dragging, setDragging] = React.useState(false);
    const drag = React.useRef<{ x: number; turn: number } | null>(null);

    const down = (event: React.PointerEvent<HTMLDivElement>) => {
        drag.current = { x: event.clientX, turn };
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const move = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!drag.current) return;
        const next = drag.current.turn + (event.clientX - drag.current.x) * 0.2;
        setTurn(Math.max(-34, Math.min(34, next)));
    };
    const up = () => {
        drag.current = null;
        setDragging(false);
    };

    React.useEffect(() => {
        if (dragging) return;
        const settle = window.setTimeout(() => setTurn(0), 220);
        return () => window.clearTimeout(settle);
    }, [dragging]);

    return (
        <div
            className={`fh-stage${dragging ? ' is-dragging' : ''}`}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerLeave={up}
        >
            <div className="fh-stage-turn" style={{ transform: `perspective(1500px) rotateY(${turn}deg)` }}>
                <div className="fh-stage-sway">
                    <Bouquet stems={HERO_STEMS} paper="ivory" ribbon="ruby" animate className="fh-bouquet" />
                </div>
            </div>
            <span className="fh-stage-hint">{dragging ? 'Turning' : 'Drag to turn'}</span>
            <div className="fh-toast">
                <span className="fh-toast-dot" />
                <span>
                    <b>Saniya</b> just opened your gift
                </span>
            </div>
        </div>
    );
}

function SeesMock() {
    return (
        <div className="fh-mock" aria-hidden="true">
            <div className="fh-mock-env">
                <span className="fh-mock-flap" />
                <span className="fh-mock-seal" />
                <span className="fh-mock-for">For Saniya</span>
                <span className="fh-mock-from">from Aarav</span>
                <span className="fh-mock-tap">Tap to open</span>
            </div>
            <div className="fh-mock-letter">
                <p>I was wrong about the small thing and I am sorry about the big one.</p>
                <p>Chai at the usual place tomorrow? I will be there early, with the good biscuits.</p>
                <span className="fh-mock-sign">— Aarav</span>
            </div>
        </div>
    );
}

export function Landing() {
    React.useEffect(() => {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (!nodes.length) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            nodes.forEach((node) => node.classList.add('is-in'));
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-in');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
        );
        nodes.forEach((node) => observer.observe(node));
        // safety: never leave a section hidden if the observer never fires
        const fallback = window.setTimeout(() => nodes.forEach((node) => node.classList.add('is-in')), 1400);
        return () => {
            window.clearTimeout(fallback);
            observer.disconnect();
        };
    }, []);

    return (
        <div className="fh">
            <header className="fh-nav">
                <div className="fh-wrap fh-nav-inner">
                    <Link to="/" className="fh-brand">
                        <Wordmark />
                    </Link>
                    <nav className="fh-nav-links">
                        <a href="#new-year">New Year</a>
                        <a href="#how">How it works</a>
                        <a href="#occasions">Occasions</a>
                        <a href="#examples">Examples</a>
                        <a href="#questions">Questions</a>
                    </nav>
                    <Link to="/create" className="fh-btn fh-btn-primary fh-nav-cta">
                        Make a bouquet
                    </Link>
                </div>
            </header>

            <section className="fh-hero fh-hero-bold">
                <div className="fh-hero-scene" aria-hidden="true">
                    <span className="fh-hero-halo" />
                    <span className="fh-hero-vignette" />
                    <span className="fh-hero-grain" />
                    <Petals />
                </div>
                <div className="fh-polaroids" aria-hidden="true">
                    {POLAROIDS.map((card, index) => (
                        <figure key={card.caption} className={`fh-polaroid fh-polaroid-${index + 1}`}>
                            <span className="fh-polaroid-art">
                                <Bouquet
                                    stems={card.stems}
                                    paper={card.paper}
                                    ribbon={card.ribbon}
                                />
                            </span>
                            <figcaption>{card.caption}</figcaption>
                        </figure>
                    ))}
                </div>
                <div className="fh-wrap fh-hero-bold-grid">
                    <div className="fh-hero-title-plane">
                        <p className="fh-eyebrow">A bouquet that arrives as a message</p>
                        <h1 className="fh-h1 fh-h1-bold">
                            Flowers she can
                            <em className="fh-grad">open with one tap.</em>
                        </h1>
                    </div>
                    <div className="fh-hero-art-plane">
                        <HeroStage />
                    </div>
                    <div className="fh-hero-card">
                        <p className="fh-lead fh-lead-bold">
                            Choose the stems, wrap them in paper, write the note. Finding Her folds the whole bouquet
                            into a single link: she taps it, an envelope opens, the flowers bloom one by one, and your
                            letter is underneath.
                        </p>
                        <div className="fh-actions fh-actions-bold">
                            <Link to="/create" className="fh-btn fh-btn-plum fh-btn-lg">
                                Make a bouquet
                            </Link>
                            <Link to={sampleHref(SAMPLES[0])} className="fh-btn fh-btn-ghost-pill fh-btn-lg">
                                Open an example
                            </Link>
                        </div>
                        <ul className="fh-facts fh-facts-bold">
                            <li>No account</li>
                            <li>Nothing to install</li>
                            <li>Never expires</li>
                        </ul>
                    </div>
                </div>
            </section>

            <div className="fh-band">
                <div className="fh-wrap fh-band-inner">
                    <span>{FLOWERS.length} flowers</span>
                    <span>{FOLIAGE.length} greens</span>
                    <span>{PAPERS.length} wraps</span>
                    <span>{RIBBONS.length} ribbons</span>
                    <span>Every one drawn by hand</span>
                </div>
            </div>

            <NewYearSection />

            <section className="fh-section fh-section-light" id="how">
                <div className="fh-wrap">
                    <div className="fh-section-head" data-reveal>
                        <p className="fh-eyebrow">How it works</p>
                        <h2 className="fh-h2">Three steps, about four minutes.</h2>
                        <p className="fh-section-sub">
                            No account, no checkout, no waiting for a delivery. You make it and send it in the same
                            minute.
                        </p>
                    </div>
                    <ol className="fh-steps" data-reveal>
                        {STEPS.map((step, index) => (
                            <li key={step.title} className="fh-step">
                                <span className="fh-step-num">{String(index + 1).padStart(2, '0')}</span>
                                <h3 className="fh-h3">{step.title}</h3>
                                <p className="fh-body">{step.body}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="fh-section" id="occasions">
                <div className="fh-wrap">
                    <div className="fh-section-head" data-reveal>
                        <p className="fh-eyebrow">Occasions</p>
                        <h2 className="fh-h2">Start from the reason.</h2>
                        <p className="fh-section-sub">
                            Each one opens the builder with a bouquet already begun. Change anything you like.
                        </p>
                    </div>
                    <div className="fh-occasion-grid" data-reveal>
                        {OCCASIONS.map((occasion) => (
                            <Link key={occasion.id} to={`/create?o=${occasion.id}`} className="fh-occasion">
                                <span className="fh-occasion-art">
                                    <svg viewBox="-30 -34 60 52" aria-hidden="true">
                                        <FlowerHead spec={byId(occasion.icon)} />
                                    </svg>
                                </span>
                                <span className="fh-occasion-text">
                                    <span className="fh-occasion-label">{occasion.label}</span>
                                    <span className="fh-occasion-note">{occasion.note}</span>
                                </span>
                                <span className="fh-occasion-arrow" aria-hidden="true">
                                    →
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className="fh-section fh-section-light" id="sees">
                <div className="fh-wrap fh-sees-grid">
                    <div className="fh-sees-copy" data-reveal>
                        <p className="fh-eyebrow">What she sees</p>
                        <h2 className="fh-h2">An envelope with her name on it.</h2>
                        <p className="fh-body">
                            She taps the link and there it is, sealed, with her name written on the front. One tap and
                            the paper opens: the stems come up first, then the heads open one at a time, then the
                            ribbon, and your letter settles in underneath.
                        </p>
                        <p className="fh-body">
                            It takes about four seconds, and it is meant to be watched, not skimmed.
                        </p>
                        <Link to="/create" className="fh-text-link">
                            Make one and see it
                        </Link>
                    </div>
                    <SeesMock />
                </div>
            </section>

            <section className="fh-section" id="examples">
                <div className="fh-wrap">
                    <div className="fh-section-head" data-reveal>
                        <p className="fh-eyebrow">Examples</p>
                        <h2 className="fh-h2">Three bouquets, ready to open.</h2>
                        <p className="fh-section-sub">Real ones, made on this page. Open any of them and see how it arrives.</p>
                    </div>
                    <div className="fh-example-grid" data-reveal>
                        {SAMPLES.map((sample) => (
                            <Link key={sample.id} to={sampleHref(sample)} className="fh-example">
                                <span className="fh-example-art">
                                    <Bouquet
                                        stems={sample.bouquet.stems}
                                        paper={sample.bouquet.paper}
                                        ribbon={sample.bouquet.ribbon}
                                    />
                                </span>
                                <span className="fh-example-body">
                                    <span className="fh-example-tag">{sample.tag}</span>
                                    <span className="fh-example-for">For {sample.for}</span>
                                    <span className="fh-example-blurb">{sample.blurb}</span>
                                    <span className="fh-example-open">Open it →</span>
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className="fh-section fh-section-light" id="questions">
                <div className="fh-wrap fh-faq-grid">
                    <div className="fh-section-head fh-faq-head" data-reveal>
                        <p className="fh-eyebrow">Questions</p>
                        <h2 className="fh-h2">The things people ask.</h2>
                    </div>
                    <div className="fh-faq" data-reveal>
                        {FAQ.map((item) => (
                            <details key={item.q} className="fh-faq-item">
                                <summary className="fh-faq-q">
                                    <span>{item.q}</span>
                                    <span className="fh-faq-mark" aria-hidden="true" />
                                </summary>
                                <p className="fh-body fh-faq-a">{item.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <section className="fh-close">
                <div className="fh-wrap">
                    <div className="fh-close-card" data-reveal>
                        <p className="fh-eyebrow fh-eyebrow-cream">Ready when you are</p>
                        <h2 className="fh-h2 fh-close-title">Some things are easier to hand over than to say.</h2>
                        <p className="fh-close-sub">
                            Four minutes, one link, no account. Send it tonight and she opens it whenever she picks up
                            her phone.
                        </p>
                        <Link to="/create" className="fh-btn fh-btn-cream fh-btn-lg">
                            Make a bouquet
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="fh-foot">
                <div className="fh-wrap fh-foot-grid">
                    <div className="fh-foot-brand">
                        <Wordmark />
                        <p className="fh-foot-line">
                            A bouquet that arrives as a message. The flowers, the paper, the note and the photo all
                            travel inside the link.
                        </p>
                    </div>
                    <div className="fh-foot-col">
                        <span className="fh-foot-head">Make</span>
                        <Link to="/create">Start a bouquet</Link>
                        {OCCASIONS.slice(0, 3).map((occasion) => (
                            <Link key={occasion.id} to={`/create?o=${occasion.id}`}>
                                {occasion.label}
                            </Link>
                        ))}
                    </div>
                    <div className="fh-foot-col">
                        <span className="fh-foot-head">Look</span>
                        {SAMPLES.map((sample) => (
                            <Link key={sample.id} to={sampleHref(sample)}>
                                For {sample.for}
                            </Link>
                        ))}
                        <a href="#questions">Questions</a>
                    </div>
                </div>
                <div className="fh-wrap fh-foot-base">
                    <span>Finding Her</span>
                    <span>Works in any browser, on any phone.</span>
                </div>
            </footer>
        </div>
    );
}
