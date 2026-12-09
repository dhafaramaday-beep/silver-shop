import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';

export function EmptyState({
    icon,
    title,
    description,
    action,
    className,
}: {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={`flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-silver-300 bg-white/60 px-6 py-16 text-center ${className ?? ''}`}
        >
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-full border border-silver-200 bg-shell text-silver-500">
                {icon ?? <SearchX className="h-6 w-6" />}
            </div>
            <h3 className="font-display text-2xl font-semibold text-navy">{title}</h3>
            {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-silver-600">{description}</p>}
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}
