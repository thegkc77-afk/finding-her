import React from 'react';

/**
 * Local stand-in for the `@instinct/files` package that the hosted copy of this app
 * runs inside. The app does its own hash routing (see src/lib/router.tsx), so the
 * router shell only has to render its children.
 */
export function FileRouter({ children }: { children?: React.ReactNode }) {
    return <>{children}</>;
}

export function CopyButton({
    text,
    label = 'Copy',
    className = 'bq-mini-btn',
}: {
    text: string;
    label?: string;
    className?: string;
}) {
    const [copied, setCopied] = React.useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            document.body.removeChild(area);
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
    };

    return (
        <button type="button" className={className} onClick={copy}>
            {copied ? 'Copied' : label}
        </button>
    );
}
