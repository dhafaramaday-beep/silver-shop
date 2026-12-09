import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'light' | 'aqua' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonStyleOptions {
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
}

const variants: Record<ButtonVariant, string> = {
    primary:
        'border border-navy bg-navy text-white shadow-[0_12px_30px_-18px_rgba(7,26,43,0.9)] hover:-translate-y-0.5 hover:border-navy-800 hover:bg-navy-800',
    outline:
        'border border-navy/20 bg-transparent text-navy hover:border-navy hover:bg-navy hover:text-white',
    ghost: 'border border-transparent bg-transparent text-navy hover:bg-navy/5',
    light:
        'border border-white/20 bg-white text-navy hover:-translate-y-0.5 hover:bg-silver-100',
    aqua: 'border border-aqua bg-aqua text-navy hover:-translate-y-0.5 hover:bg-aqua-light',
    danger: 'border border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100',
};

const sizes: Record<ButtonSize, string> = {
    sm: 'min-h-9 px-4 py-2 text-[11px]',
    md: 'min-h-11 px-5 py-2.5 text-xs',
    lg: 'min-h-12 px-7 py-3 text-xs',
    icon: 'h-10 w-10 p-0',
};

export function buttonStyles({ variant = 'primary', size = 'md', className }: ButtonStyleOptions = {}): string {
    return clsx(
        'inline-flex items-center justify-center gap-2 rounded-full font-bold uppercase tracking-[0.11em] transition-all duration-300 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
    );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    { className, variant = 'primary', size = 'md', loading = false, disabled, children, type = 'button', ...props },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            className={buttonStyles({ variant, size, className })}
            disabled={disabled || loading}
            {...props}
        >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
});
