import { Minus, Plus } from 'lucide-react';
import { clsx } from 'clsx';

export function QuantityStepper({
    value,
    onChange,
    min = 1,
    max = 99,
    size = 'md',
    className,
}: {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    size?: 'sm' | 'md';
    className?: string;
}) {
    const buttonClass =
        'grid place-items-center text-navy transition hover:bg-silver-100 disabled:pointer-events-none disabled:opacity-30';

    return (
        <div
            className={clsx(
                'inline-flex items-center overflow-hidden rounded-full border border-silver-300 bg-white',
                size === 'sm' ? 'h-9' : 'h-12',
                className,
            )}
        >
            <button
                type="button"
                className={clsx(buttonClass, size === 'sm' ? 'h-9 w-9' : 'h-12 w-11')}
                onClick={() => onChange(Math.max(min, value - 1))}
                disabled={value <= min}
                aria-label="Kurangi jumlah"
            >
                <Minus className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
            </button>
            <span
                className={clsx(
                    'grid place-items-center border-x border-silver-200 text-center font-bold text-navy',
                    size === 'sm' ? 'h-9 min-w-9 px-2 text-xs' : 'h-12 min-w-12 px-3 text-sm',
                )}
                aria-live="polite"
            >
                {value}
            </span>
            <button
                type="button"
                className={clsx(buttonClass, size === 'sm' ? 'h-9 w-9' : 'h-12 w-11')}
                onClick={() => onChange(Math.min(max, value + 1))}
                disabled={value >= max}
                aria-label="Tambah jumlah"
            >
                <Plus className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
            </button>
        </div>
    );
}
