import React from 'react';

/** The site mark: a small drawn flower beside the name. */
export function Wordmark({ tone = 'ink' }: { tone?: 'ink' | 'cream' }) {
    return (
        <span className={`bq-brand bq-brand-${tone}`}>
            <svg viewBox="-12 -12 24 24" aria-hidden="true" className="bq-brand-mark">
                <g fill="currentColor">
                    {[0, 72, 144, 216, 288].map((angle) => (
                        <ellipse key={angle} rx={3.4} ry={5.4} cy={-5.6} transform={`rotate(${angle})`} opacity={0.92} />
                    ))}
                </g>
                <circle r={2.1} fill="currentColor" opacity={0.45} />
            </svg>
            <span className="bq-brand-name">Finding Her</span>
        </span>
    );
}
