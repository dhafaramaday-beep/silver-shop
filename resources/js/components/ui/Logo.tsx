import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

function WatchMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
            <circle cx="22" cy="22" r="20" stroke="currentColor" strokeWidth="1.25" opacity="0.9" />
            <circle cx="22" cy="22" r="15.5" stroke="currentColor" strokeWidth="0.75" opacity="0.35" />
            <path d="M22 11.5V22l7 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="22" cy="22" r="1.8" fill="currentColor" />
            <path
                d="M7 33.5c4.2-2.8 7.6-2.8 11.8 0 4.2 2.7 7.6 2.7 11.8 0 2.1-1.4 4-2 6.4-1.7"
                stroke="#63d9e1"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.9"
            />
        </svg>
    );
}

export function Logo({
    light = false,
    compact = false,
    asLink = true,
}: {
    light?: boolean;
    compact?: boolean;
    asLink?: boolean;
}) {
    const className = clsx(
        'group inline-flex items-center gap-2.5 transition-opacity',
        asLink && 'hover:opacity-80',
        light ? 'text-white' : 'text-navy',
    );

    const content = (
        <>
            <WatchMark className={clsx('shrink-0', compact ? 'h-8 w-8' : 'h-10 w-10')} />
            <span className="flex flex-col leading-none">
                <span className={clsx('font-display font-semibold tracking-[0.16em]', compact ? 'text-lg' : 'text-[1.35rem]')}>
                    SILVER SHOP
                </span>
                {!compact && (
                    <span
                        className={clsx(
                            'mt-1 pl-0.5 text-[7.5px] font-bold uppercase tracking-[0.36em]',
                            light ? 'text-white/45' : 'text-silver-500',
                        )}
                    >
                        Fine watches
                    </span>
                )}
            </span>
        </>
    );

    if (!asLink) {
        return (
            <span className={className} aria-label="Silver Shop">
                {content}
            </span>
        );
    }

    return (
        <Link to="/" className={className} aria-label="Silver Shop — Beranda">
            {content}
        </Link>
    );
}
