import React from 'react';

/** A few petals drifting down the hero. Decorative only. */
export function Petals({ count = 11 }: { count?: number }) {
    const petals = React.useMemo(
        () =>
            Array.from({ length: count }, (_, i) => ({
                left: (i * 97) % 100,
                delay: -((i * 3.4) % 22),
                duration: 17 + (i % 5) * 4,
                width: 9 + (i % 4) * 4,
                drift: (i % 2 === 0 ? 1 : -1) * (22 + (i % 3) * 18),
                fall: 760 + (i % 3) * 90,
                opacity: 0.18 + (i % 3) * 0.1,
            })),
        [count],
    );

    return (
        <div className="fh-petals" aria-hidden="true">
            {petals.map((petal, index) => (
                <span
                    key={index}
                    className="fh-petal"
                    style={
                        {
                            left: `${petal.left}%`,
                            width: `${petal.width}px`,
                            height: `${Math.round(petal.width * 0.74)}px`,
                            animationDelay: `${petal.delay}s`,
                            animationDuration: `${petal.duration}s`,
                            opacity: petal.opacity,
                            '--drift': `${petal.drift}px`,
                            '--fall': `${petal.fall}px`,
                        } as React.CSSProperties
                    }
                />
            ))}
        </div>
    );
}
