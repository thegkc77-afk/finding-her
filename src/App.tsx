import React from 'react';
import { Builder } from './builder/Builder';
import { Gift } from './gift/Gift';
import { Landing } from './landing/Landing';
import { Link, useRoute } from './lib/router';
import { decode } from './lib/payload';
import { Wordmark } from './brand/Wordmark';
import { SiteHeader } from './brand/SiteHeader';

function Lost() {
    return (
        <div className="bq-home bq-lost">
            <Wordmark />
            <h1 className="bq-hero-title">This link has no flowers in it.</h1>
            <p className="bq-hero-sub">
                The part of the address that carries the bouquet is missing or was cut short. Ask for the link again, or
                make one yourself.
            </p>
            <Link to="/" className="bq-cta bq-cta-lg">Go to Finding Her</Link>
        </div>
    );
}

export function App() {
    const route = useRoute();
    const bouquet = React.useMemo(() => (route.kind === 'gift' ? decode(route.payload) : null), [route]);

    React.useEffect(() => {
        if (typeof document === 'undefined') return;
        if (route.kind === 'gift' && bouquet) {
            document.title = bouquet.to ? `For ${bouquet.to} — Finding Her` : 'A bouquet for you — Finding Her';
        } else if (route.kind === 'create') {
            document.title = 'Make a bouquet — Finding Her';
        } else {
            document.title = 'Finding Her — a bouquet in a link';
        }
    }, [route, bouquet]);

    if (route.kind === 'gift') {
        if (!bouquet || bouquet.stems.length === 0) return <Lost />;
        return <Gift bouquet={bouquet} />;
    }
    if (route.kind === 'create') {
        return (
            <>
                <SiteHeader />
                <Builder />
            </>
        );
    }
    return <Landing />;
}
