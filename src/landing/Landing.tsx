import { Bouquet } from '../bouquet/Bouquet';
import { FLOWERS, FOLIAGE, HERO_STEMS, PAPERS, RIBBONS } from '../bouquet/catalog';
import { Wordmark } from '../brand/Wordmark';
import { Link } from '../lib/router';
import { SAMPLES, sampleHref } from './samples';

const STEPS = [
    {
        title: 'Pick the stems',
        body: 'Twenty-one flowers and nine greens, every one drawn by hand. Tap to add, drag a flower head to place it, then choose the paper and the ribbon.',
    },
    {
        title: 'Write the note',
        body: 'Her name, your name, and the few lines you actually mean. Add a photo if you have one you both like. It sits in the bouquet like an instant photo.',
    },
    {
        title: 'Send the link',
        body: 'One tap makes the link and a line to paste with it. Drop both into WhatsApp or Instagram. That is the whole gift, and it never expires.',
    },
];

export function Landing() {
    return (
        <div className="bq-home">
            <header className="bq-home-bar">
                <Wordmark />
                <Link to="/create" className="bq-home-make">Make one</Link>
            </header>

            <section className="bq-hero">
                <div className="bq-hero-copy">
                    <p className="bq-eyebrow">A bouquet that arrives as a message</p>
                    <h1 className="bq-hero-title">Flowers she can open with one tap.</h1>
                    <p className="bq-hero-sub">
                        Choose the stems, wrap them in paper, write the note. Finding Her folds the whole bouquet into a
                        single link. She taps it, an envelope opens, the flowers bloom one by one, and your letter is
                        underneath.
                    </p>
                    <div className="bq-hero-actions">
                        <Link to="/create" className="bq-cta bq-cta-lg">Make a bouquet</Link>
                        <Link to={sampleHref(SAMPLES[0])} className="bq-ghost">Open an example</Link>
                    </div>
                    <p className="bq-hero-fine">No account. Nothing to install. The link never expires.</p>
                </div>
                <div className="bq-hero-art">
                    <div className="bq-hero-frame">
                        <Bouquet stems={HERO_STEMS} paper="blush" ribbon="ruby" className="bq-sway" />
                    </div>
                    <p className="bq-hero-art-note">Nothing to water. Nothing to deliver.</p>
                </div>
            </section>

            <section className="bq-examples">
                <h2 className="bq-section-title">Three bouquets, ready to open</h2>
                <p className="bq-section-sub">Real ones, made on this page. Open any of them and see how it arrives.</p>
                <div className="bq-example-grid">
                    {SAMPLES.map((sample) => (
                        <Link key={sample.id} to={sampleHref(sample)} className="bq-example">
                            <span className="bq-example-art">
                                <Bouquet
                                    stems={sample.bouquet.stems}
                                    paper={sample.bouquet.paper}
                                    ribbon={sample.bouquet.ribbon}
                                />
                            </span>
                            <span className="bq-example-body">
                                <span className="bq-example-tag">{sample.tag}</span>
                                <span className="bq-example-for">For {sample.for}</span>
                                <span className="bq-example-blurb">{sample.blurb}</span>
                                <span className="bq-example-open">Open it</span>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="bq-steps">
                <h2 className="bq-section-title">Three steps, about four minutes</h2>
                <ol className="bq-step-list">
                    {STEPS.map((step, index) => (
                        <li key={step.title} className="bq-step">
                            <span className="bq-step-num">{index + 1}</span>
                            <span className="bq-step-body">
                                <span className="bq-step-title">{step.title}</span>
                                <span className="bq-step-text">{step.body}</span>
                            </span>
                        </li>
                    ))}
                </ol>
                <div className="bq-strip">
                    <span>{FLOWERS.length} flowers</span>
                    <span>{FOLIAGE.length} greens</span>
                    <span>{PAPERS.length} wraps</span>
                    <span>{RIBBONS.length} ribbons</span>
                </div>
            </section>

            <section className="bq-close">
                <p className="bq-close-line">Some things are easier to hand over than to say.</p>
                <Link to="/create" className="bq-cta bq-cta-lg">Make a bouquet</Link>
            </section>

            <footer className="bq-home-foot">
                <Wordmark />
                <p className="bq-fine">Works in any browser, on any phone. The link carries the flowers, the paper, the note and the photo, so there is nothing on a server to lose.</p>
            </footer>
        </div>
    );
}
