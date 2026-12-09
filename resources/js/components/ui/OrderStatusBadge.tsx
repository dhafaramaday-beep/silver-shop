import { clsx } from 'clsx';
import { ORDER_STATUS_META } from '@/lib/constants';
import type { OrderStatus } from '@/types';

export function OrderStatusBadge({
    status,
    className,
    dot = true,
}: {
    status: OrderStatus;
    className?: string;
    dot?: boolean;
}) {
    const meta = ORDER_STATUS_META[status] ?? {
        label: status,
        className: 'bg-silver-100 text-silver-600 border-silver-200',
        dot: 'bg-silver-400',
    };

    return (
        <span
            className={clsx(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em]',
                meta.className,
                className,
            )}
        >
            {dot && <span className={clsx('h-1.5 w-1.5 rounded-full', meta.dot)} />}
            {meta.label}
        </span>
    );
}
