import React from 'react';
import { Bouquet } from '../bouquet/Bouquet';
import { Link } from '../lib/router';
import { occasionById } from './occasions';
import { SAMPLES, sampleHref } from './samples';

const NEW_YEAR = occasionById('newyear');
const SAMPLE = SAMPLES.find((sample) => sample.id === 'newyear');

/** Days, hours and minutes until the next 1 January, local midnight. */
function useCountdown() {
    const [now, setNow] = React.useState(() => Date.now());
    React.useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), 20000);
        return () => window.clearInterval(id);
    }, []);
    const year = new Date(now).getFullYear();
    const target = new Date(year + 1, 0, 1, 0, 0, 0, 0).getTime();
    const ms = Math.max(0, target - now);
    return {
        days: Math.floor(ms / 86400000),
        hours: Math.floor((ms % 86400000) / 3600000),
        minutes: Math.floor((ms % 3600000) / 60000),
    };
}

const plural = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;

export function NewYearSection() {
    const { days, hours, minutes } = useCountdown();
    const showCountdown = days <= 21;

    return (
        <section className="fh-ny" id="new-year">
            <div className="fh-wrap">
                <div className="fh-ny-panel">
                    <span className="fh-ny-stars" aria-hidden="true">
                        {[
                            [12, 22, 2.4],
                            [26, 68, 1.6],
                            [38, 12, 1.4],
                            [54, 84, 2],
                            [68, 30, 1.5],
                            [81, 62, 2.2],
                            [92, 18, 1.6],
                            [46, 46, 1.3],
                        ].map(([left, top, size], index) => (
                            <i
                                key={index}
                                style={{
                                    left: `${left}%`,
                                    top: `${top}%`,
                                    width: `${size}px`,
                                    height: `${size}px`,
                                    animationDelay: `${index * 0.9}s`,
                                }}
                            />
                        ))}
                    </span>

                    <div className="fh-ny-copy">
                        <p className="fh-ny-eyebrow">New Year</p>
                        <h2 className="fh-ny-title">
                            Happy New Year,
                            <br />
                            in a bouquet.
                        </h2>
                        <p className="fh-ny-lead">
                            Ivory paper, a gold ribbon, and a note about the year turning. She taps the link at
                            midnight and the flowers open one by one.
                        </p>

                        {showCountdown ? (
                            <p className="fh-ny-count">
                                <span className="fh-ny-count-label">Midnight, your time</span>
                                <span className="fh-ny-count-value">
                                    {days > 0 ? <b>{plural(days, 'day', 'days')}</b> : null}
                                    {days > 0 || hours > 0 ? <b>{plural(hours, 'hour', 'hours')}</b> : null}
                                    <b>{plural(minutes, 'minute', 'minutes')}</b>
                                </span>
                            </p>
                        ) : null}

                        <div className="fh-actions fh-ny-actions">
                            <Link to="/create?o=newyear" className="fh-btn fh-btn-gold fh-btn-lg">
                                Make a New Year bouquet
                            </Link>
                            {SAMPLE ? (
                                <Link to={sampleHref(SAMPLE)} className="fh-btn fh-btn-nyghost fh-btn-lg">
                                    Open one
                                </Link>
                            ) : null}
                        </div>
                        <p className="fh-ny-fine">Free, no account, opens on any phone. The link never expires.</p>
                    </div>

                    <div className="fh-ny-stage">
                        <div className="fh-ny-stage-inner">
                            {NEW_YEAR ? (
                                <Bouquet
                                    stems={NEW_YEAR.stems}
                                    paper={NEW_YEAR.paper}
                                    ribbon={NEW_YEAR.ribbon}
                                    className="fh-bouquet fh-ny-bouquet"
                                />
                            ) : null}
                        </div>
                        <p className="fh-ny-stage-cap">Ivory wrap · gold ribbon</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
