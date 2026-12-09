import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CreditCard, Search, ShoppingBag, X } from 'lucide-react';
import { api, queryString } from '@/lib/api';
import type { Order, Paginated } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate, formatIDR } from '@/lib/format';
import { ORDER_STATUS_META } from '@/lib/constants';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

const statusOptions = [
    { value: 'all', label: 'Semua status' },
    ...Object.entries(ORDER_STATUS_META).map(([value, meta]) => ({ value, label: meta.label })),
];

const paymentOptions = [
    { value: 'all', label: 'Semua pembayaran' },
    { value: 'unpaid', label: 'Belum dibayar' },
    { value: 'paid', label: 'Dibayar' },
    { value: 'refunded', label: 'Dikembalikan' },
];

const paymentBadge: Record<string, string> = {
    unpaid: 'bg-amber-50 text-amber-700 border-amber-200',
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    refunded: 'bg-slate-100 text-slate-600 border-slate-200',
};

const paymentLabel: Record<string, string> = {
    unpaid: 'Belum dibayar',
    paid: 'Dibayar',
    refunded: 'Refund',
};

export function AdminOrdersPage() {
    usePageTitle('Admin · Pesanan');
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Paginated<Order> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [status, setStatus] = useState('all');
    const [paymentStatus, setPaymentStatus] = useState('all');
    const [searchInput, setSearchInput] = useState('');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<Paginated<Order>>(
            `/admin/orders${queryString({
                q: query || null,
                status: status === 'all' ? null : status,
                payment_status: paymentStatus === 'all' ? null : paymentStatus,
                per_page: 15,
                page,
            })}`,
        )
            .then((response) => {
                if (mounted) setOrders(response);
            })
            .catch((err: Error) => {
                if (mounted) setError(err.message);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [query, status, paymentStatus, page, reloadKey]);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        setQuery(searchInput.trim());
        setPage(1);
    };

    const hasFilters = query !== '' || status !== 'all' || paymentStatus !== 'all';
    const reset = () => {
        setSearchInput('');
        setQuery('');
        setStatus('all');
        setPaymentStatus('all');
        setPage(1);
    };

    return (
        <>
            <AdminPageHeader
                eyebrow="Operasional"
                title="Pesanan"
                description="Kelola semua pesanan, verifikasi pembayaran, dan perbarui status pengiriman."
                actions={
                    <button
                        type="button"
                        onClick={() => navigate('/admin/produk')}
                        className="inline-flex items-center gap-2 rounded-full border border-silver-300 bg-white px-4 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:border-navy"
                    >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Kelola produk
                    </button>
                }
            />

            <div className="rounded-2xl border border-silver-200 bg-white">
                <div className="flex flex-col gap-3 border-b border-silver-200 p-4 lg:flex-row lg:items-center">
                    <form onSubmit={submitSearch} className="relative min-w-0 flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-400" />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(event) => setSearchInput(event.target.value)}
                            placeholder="Cari nomor pesanan, nama, atau email…"
                            aria-label="Cari pesanan"
                            className="w-full rounded-xl border border-silver-300 bg-white py-2.5 pl-10 pr-10 text-xs text-navy outline-none transition placeholder:text-silver-500 focus:border-aqua-dark focus:ring-4 focus:ring-aqua/15"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchInput('');
                                    if (query) {
                                        setQuery('');
                                        setPage(1);
                                    }
                                }}
                                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-silver-400 hover:bg-silver-100 hover:text-navy"
                                aria-label="Hapus pencarian"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </form>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter status pesanan"
                            className="rounded-xl border border-silver-300 bg-white px-3 py-2.5 text-[10px] font-semibold text-navy outline-none transition focus:border-aqua-dark"
                        >
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <select
                            value={paymentStatus}
                            onChange={(event) => {
                                setPaymentStatus(event.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter status pembayaran"
                            className="rounded-xl border border-silver-300 bg-white px-3 py-2.5 text-[10px] font-semibold text-navy outline-none transition focus:border-aqua-dark"
                        >
                            {paymentOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-silver-100 px-4 py-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">
                        {loading && !orders ? 'Memuat pesanan…' : `${orders?.meta.total ?? 0} pesanan`}
                    </p>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={reset}
                            className="text-[9px] font-bold uppercase tracking-[0.08em] text-aqua-dark underline decoration-aqua/40 underline-offset-4"
                        >
                            Reset filter
                        </button>
                    )}
                </div>

                {error ? (
                    <div className="p-5">
                        <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                    </div>
                ) : loading && !orders ? (
                    <div className="p-4">
                        <TableSkeleton rows={7} />
                    </div>
                ) : orders && orders.data.length === 0 ? (
                    <div className="p-5">
                        <EmptyState
                            title={hasFilters ? 'Pesanan tidak ditemukan' : 'Belum ada pesanan'}
                            description={
                                hasFilters
                                    ? 'Coba ubah kata kunci atau filter status.'
                                    : 'Pesanan dari pelanggan akan muncul di sini.'
                            }
                            action={
                                hasFilters ? (
                                    <Button variant="outline" size="sm" onClick={reset}>
                                        Reset filter
                                    </Button>
                                ) : undefined
                            }
                        />
                    </div>
                ) : orders ? (
                    <>
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[900px] text-left">
                                <thead>
                                    <tr className="border-b border-silver-100 bg-silver-50/50 text-[8px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                        <th className="px-5 py-3">Pesanan</th>
                                        <th className="px-4 py-3">Pelanggan</th>
                                        <th className="px-4 py-3">Item</th>
                                        <th className="px-4 py-3">Total</th>
                                        <th className="px-4 py-3">Pembayaran</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-5 py-3" />
                                    </tr>
                                </thead>
                                <tbody className={clsx('divide-y divide-silver-100', loading && 'opacity-60')}>
                                    {orders.data.map((order) => (
                                        <tr key={order.id} className="transition hover:bg-silver-50/50">
                                            <td className="px-5 py-3.5">
                                                <Link
                                                    to={`/admin/pesanan/${order.order_number}`}
                                                    className="text-[11px] font-bold text-navy transition hover:text-aqua-dark"
                                                >
                                                    {order.order_number}
                                                </Link>
                                                <p className="mt-0.5 text-[9px] text-silver-400">
                                                    {formatDate(order.created_at)}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="text-[10px] font-semibold text-navy">
                                                    {order.customer_name}
                                                </p>
                                                <p className="mt-0.5 text-[9px] text-silver-400">{order.customer_email}</p>
                                            </td>
                                            <td className="px-4 py-3.5 text-[10px] text-silver-600">
                                                {order.items_count ?? 0}
                                            </td>
                                            <td className="px-4 py-3.5 text-[10px] font-bold text-navy">
                                                {formatIDR(order.total)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="text-[10px] font-medium text-silver-600">
                                                    {order.payment_method_label}
                                                </p>
                                                <span
                                                    className={clsx(
                                                        'mt-1 inline-block rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.04em]',
                                                        paymentBadge[order.payment_status] ?? paymentBadge.unpaid,
                                                    )}
                                                >
                                                    {paymentLabel[order.payment_status] ?? order.payment_status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <OrderStatusBadge status={order.status} dot={false} />
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Link
                                                    to={`/admin/pesanan/${order.order_number}`}
                                                    className="grid h-8 w-8 place-items-center rounded-full border border-silver-200 text-silver-500 transition hover:border-navy hover:bg-navy hover:text-white"
                                                    aria-label={`Kelola ${order.order_number}`}
                                                >
                                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className={clsx('divide-y divide-silver-100 lg:hidden', loading && 'opacity-60')}>
                            {orders.data.map((order) => (
                                <Link
                                    key={order.id}
                                    to={`/admin/pesanan/${order.order_number}`}
                                    className="block px-4 py-4 transition hover:bg-silver-50/60"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-[11px] font-bold text-navy">{order.order_number}</p>
                                            <p className="mt-0.5 text-[9px] text-silver-400">
                                                {formatDate(order.created_at)} · {order.customer_name}
                                            </p>
                                        </div>
                                        <OrderStatusBadge status={order.status} dot={false} />
                                    </div>
                                    <div className="mt-3 flex items-center justify-between gap-3 text-[10px]">
                                        <span className="flex items-center gap-1.5 text-silver-500">
                                            <CreditCard className="h-3 w-3" />
                                            {order.payment_method_label}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] text-silver-400">{order.items_count ?? 0} item</span>
                                            <span className="font-bold text-navy">{formatIDR(order.total)}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </>
                ) : null}

                {orders && orders.meta.last_page > 1 && (
                    <div className="border-t border-silver-200 p-4">
                        <Pagination
                            currentPage={orders.meta.current_page}
                            lastPage={orders.meta.last_page}
                            onPageChange={(nextPage) => {
                                setPage(nextPage);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                        />
                    </div>
                )}
            </div>
        </>
    );
}
