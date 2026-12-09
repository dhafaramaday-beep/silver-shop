import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

export function Pagination({
    currentPage,
    lastPage,
    onPageChange,
    className,
}: {
    currentPage: number;
    lastPage: number;
    onPageChange: (page: number) => void;
    className?: string;
}) {
    if (lastPage <= 1) return null;

    const pages: number[] = [];
    const start = Math.max(1, Math.min(currentPage - 2, lastPage - 4));
    const end = Math.min(lastPage, start + 4);

    for (let page = start; page <= end; page++) {
        pages.push(page);
    }

    return (
        <nav aria-label="Pagination" className={clsx('flex items-center justify-center gap-2', className)}>
            <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Halaman sebelumnya"
                className="grid h-10 w-10 place-items-center rounded-full border border-silver-300 bg-white text-navy transition hover:border-navy hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-40"
            >
                <ChevronLeft className="h-4 w-4" />
            </button>
            {pages.map((page) => (
                <button
                    key={page}
                    type="button"
                    onClick={() => onPageChange(page)}
                    aria-current={page === currentPage ? 'page' : undefined}
                    className={clsx(
                        'grid h-10 min-w-10 place-items-center rounded-full border px-2 text-xs font-bold transition',
                        page === currentPage
                            ? 'border-navy bg-navy text-white'
                            : 'border-silver-300 bg-white text-silver-600 hover:border-navy hover:text-navy',
                    )}
                >
                    {page}
                </button>
            ))}
            <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === lastPage}
                aria-label="Halaman berikutnya"
                className="grid h-10 w-10 place-items-center rounded-full border border-silver-300 bg-white text-navy transition hover:border-navy hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-40"
            >
                <ChevronRight className="h-4 w-4" />
            </button>
        </nav>
    );
}
