import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

export function Spinner({ className }: { className?: string }) {
    return <Loader2 className={clsx('h-5 w-5 animate-spin', className)} aria-hidden="true" />;
}

export function PageLoader({ label = 'Memuat Silver Shop…' }: { label?: string }) {
    return (
        <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-center">
            <div className="relative grid h-16 w-16 place-items-center">
                <span className="absolute inset-0 rounded-full border border-aqua/30 animate-ripple" />
                <span className="grid h-11 w-11 place-items-center rounded-full border border-silver-300 bg-white text-navy">
                    <Spinner />
                </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-silver-500">{label}</p>
        </div>
    );
}

export function CardSkeleton({ className }: { className?: string }) {
    return (
        <div className={clsx('overflow-hidden rounded-2xl border border-silver-200 bg-white', className)}>
            <div className="aspect-[4/5] animate-pulse bg-silver-100" />
            <div className="space-y-3 p-4">
                <div className="h-2.5 w-1/3 animate-pulse rounded-full bg-silver-200" />
                <div className="h-4 w-4/5 animate-pulse rounded-full bg-silver-200" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-silver-100" />
            </div>
        </div>
    );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
            {Array.from({ length: count }).map((_, index) => (
                <CardSkeleton key={index} />
            ))}
        </div>
    );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: rows }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-xl bg-silver-100" />
            ))}
        </div>
    );
}
