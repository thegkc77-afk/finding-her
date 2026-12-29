import { Link } from '../lib/router';
import { Wordmark } from './Wordmark';

/** The bar across the top of the builder and the gift, matching the landing page. */
export function SiteHeader({ gift = false }: { gift?: boolean }) {
    return (
        <header className="fh-nav fh-nav-page">
            <div className="fh-wrap fh-nav-inner">
                <Link to="/" className="fh-brand">
                    <Wordmark />
                </Link>
                <nav className="fh-nav-links">
                    <Link to="/">{gift ? 'What is this' : 'Home'}</Link>
                </nav>
                <Link to="/create" className="fh-btn fh-btn-primary fh-nav-cta">
                    Make a bouquet
                </Link>
            </div>
        </header>
    );
}
