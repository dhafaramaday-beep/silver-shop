import type { ReactNode } from 'react';

export function AdminPageHeader({
    eyebrow,
    title,
    description,
    actions,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
                {eyebrow && (
                    <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-aqua-dark">
                        {eyebrow}
                    </span>
                )}
                <h1 className="mt-2 font-display text-4xl leading-none tracking-[-0.02em] text-navy sm:text-5xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-2.5 max-w-2xl text-xs leading-6 text-silver-600 sm:text-sm">{description}</p>
                )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
