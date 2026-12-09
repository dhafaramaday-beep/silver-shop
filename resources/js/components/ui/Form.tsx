import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export const inputClass =
    'w-full rounded-xl border border-silver-300 bg-white px-4 py-3 text-sm text-navy shadow-[0_1px_2px_rgba(7,26,43,0.03)] transition placeholder:text-silver-500 focus:border-aqua-dark focus:outline-none focus:ring-4 focus:ring-aqua/15 disabled:cursor-not-allowed disabled:bg-silver-100 disabled:text-silver-500';

export const inputErrorClass = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100';

export function fieldClass(error?: string | null, extra?: string): string {
    return clsx(inputClass, error && inputErrorClass, extra);
}

interface FormFieldProps {
    label: string;
    htmlFor?: string;
    required?: boolean;
    hint?: string;
    error?: string | null;
    children: ReactNode;
    className?: string;
}

export function FormField({ label, htmlFor, required, hint, error, children, className }: FormFieldProps) {
    return (
        <div className={clsx('space-y-2', className)}>
            <label htmlFor={htmlFor} className="flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-navy">
                {label}
                {required && <span className="text-aqua-dark">*</span>}
            </label>
            {children}
            {error ? (
                <p className="text-xs font-medium text-rose-600">{error}</p>
            ) : hint ? (
                <p className="text-xs leading-relaxed text-silver-600">{hint}</p>
            ) : null}
        </div>
    );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
    return <input {...props} className={clsx(inputClass, props.className)} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
    return <select {...props} className={clsx(inputClass, 'appearance-none pr-10', props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea {...props} className={clsx(inputClass, 'min-h-28 resize-y', props.className)} />;
}
