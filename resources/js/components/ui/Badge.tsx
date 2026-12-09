import type { ReactNode } from 'react';
import { clsx } from 'clsx';

type BadgeTone = 'navy' | 'silver' | 'aqua' | 'success' | 'warning' | 'danger' | 'outline';

const tones: Record<BadgeTone, string> = {
    navy: 'border-navy/10 bg-navy text-white',
    silver: 'border-silver-200 bg-silver-100 text-silver-600',
    aqua: 'border-aqua/30 bg-aqua-soft text-aqua-dark',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
    danger: 'border-rose-200 bg-rose-50 text-rose-700',
    outline: 'border-white/20 bg-white/10 text-white backdrop-blur-sm',
};

export function Badge({
    children,
    tone = 'silver',
    className,
}: {
    children: ReactNode;
    tone?: BadgeTone;
    className?: string;
}) {
    return (
        <span
            className={clsx(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em]',
                tones[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
