import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export function SectionHeading({
    eyebrow,
    title,
    description,
    action,
    align = 'left',
    light = false,
    className,
}: {
    eyebrow?: string;
    title: ReactNode;
    description?: string;
    action?: ReactNode;
    align?: 'left' | 'center';
    light?: boolean;
    className?: string;
}) {
    return (
        <div
            className={clsx(
                'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
                align === 'center' && 'md:flex-col md:items-center md:text-center',
                className,
            )}
        >
            <div className={clsx('max-w-2xl', align === 'center' && 'mx-auto')}>
                {eyebrow && (
                    <span className={clsx('eyebrow', light ? 'text-aqua' : 'text-aqua-dark')}>
                        {eyebrow}
                    </span>
                )}
                <h2
                    className={clsx(
                        'mt-4 font-display text-4xl leading-[1.03] font-medium tracking-[-0.02em] text-balance md:text-[3.35rem]',
                        light ? 'text-white' : 'text-navy',
                    )}
                >
                    {title}
                </h2>
                {description && (
                    <p
                        className={clsx(
                            'mt-4 max-w-xl text-sm leading-7',
                            align === 'center' && 'mx-auto',
                            light ? 'text-white/60' : 'text-silver-600',
                        )}
                    >
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
