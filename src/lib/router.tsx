import React from 'react';

export type Route = { kind: 'home' } | { kind: 'create' } | { kind: 'gift'; payload: string };

const GIFT_SEGMENT = /\/g\/([A-Za-z0-9\-_]+)/;
const LISTENERS = new Set<() => void>();

/** The route lives in the hash: #/ , #/create , #/g/<payload>. */
function currentPath(): string {
    if (typeof window === 'undefined' || !window.location) return '/';
    const hash = window.location.hash || '';
    let decoded = hash;
    try {
        decoded = decodeURIComponent(hash);
    } catch {
        decoded = hash;
    }
    const fromHash = decoded.replace(/^#/, '');
    if (fromHash) return fromHash.startsWith('/') ? fromHash : `/${fromHash}`;
    return window.location.pathname || '/';
}

function parse(): Route {
    if (typeof window === 'undefined' || !window.location) return { kind: 'home' };
    const path = currentPath();
    const gift = GIFT_SEGMENT.exec(path);
    if (gift) return { kind: 'gift', payload: gift[1] };
    if (/\/create\/?$/.test(path.split('?')[0])) return { kind: 'create' };
    return { kind: 'home' };
}

export function useRoute(): Route {
    const [route, setRoute] = React.useState<Route>(parse);
    React.useEffect(() => {
        const update = () => setRoute(parse());
        LISTENERS.add(update);
        window.addEventListener('hashchange', update);
        window.addEventListener('popstate', update);
        return () => {
            LISTENERS.delete(update);
            window.removeEventListener('hashchange', update);
            window.removeEventListener('popstate', update);
        };
    }, []);
    return route;
}

/** A link target for a route. */
export function href(path: string): string {
    const clean = path.startsWith('/') ? path : `/${path}`;
    return `#${clean}`;
}

export function navigate(path: string) {
    if (typeof window === 'undefined' || !window.location) return;
    const target = href(path);
    if (window.location.hash === target) {
        LISTENERS.forEach((listener) => listener());
        return;
    }
    window.location.hash = target;
    window.scrollTo(0, 0);
}

/** An anchor that routes in place. */
export function Link({
    to,
    className,
    children,
    onClick,
}: {
    to: string;
    className?: string;
    children: React.ReactNode;
    onClick?: () => void;
}) {
    return (
        <a
            className={className}
            href={href(to)}
            onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                onClick?.();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}
