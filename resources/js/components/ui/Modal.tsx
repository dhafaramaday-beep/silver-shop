import { useEffect, useId } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

const sizes = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
};

export function Modal({
    open,
    onClose,
    title,
    description,
    children,
    footer,
    size = 'md',
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: keyof typeof sizes;
}) {
    const titleId = useId();

    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
            <button
                type="button"
                className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
                onClick={onClose}
                aria-label="Tutup dialog"
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={clsx(
                    'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-shell shadow-2xl sm:rounded-[1.75rem]',
                    sizes[size],
                )}
            >
                <div className="flex items-start justify-between gap-6 border-b border-silver-200 px-6 py-5 sm:px-8">
                    <div>
                        <h2 id={titleId} className="font-display text-2xl font-semibold leading-tight text-navy sm:text-3xl">
                            {title}
                        </h2>
                        {description && <p className="mt-1.5 text-xs leading-relaxed text-silver-600">{description}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-silver-300 text-silver-500 transition hover:border-navy hover:bg-navy hover:text-white"
                        aria-label="Tutup"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">{children}</div>
                {footer && (
                    <div className="border-t border-silver-200 bg-white/60 px-6 py-4 sm:px-8">{footer}</div>
                )}
            </div>
        </div>,
        document.body,
    );
}
