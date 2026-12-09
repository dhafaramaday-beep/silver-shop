import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    CalendarDays,
    ChevronRight,
    ClipboardList,
    Clock3,
    CreditCard,
    Search,
    ShoppingBag,
    X,
} from 'lucide-react';
import { api, queryString } from '@/lib/api';
import type { Order, OrderStatus, Paginated } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate, formatIDR } from '@/lib/format';
import { ORDER_STATUS_META } from '@/lib/constants';
import { AccountLayout } from '@/components/account/AccountLayout';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button, buttonStyles } from '@/components/ui/Button';
import { clsx } from 'clsx';

const statusFilters: { value: 'all' | OrderStatus; label: string }[] = [
    { value: 'all', label: 'Semua' },
    ...(['pending_payment', 'paid', 'processing', 'shipped', 'completed', 'cancelled'] as OrderStatus[]).map(
        (value) => ({ value, label: ORDER_STATUS_META[value].label }),
    ),
];

function OrderSkeleton() {
    return (
        <div className="animate-pulse rounded-2xl border border-silver-200 bg-white p-5">
            <div className="flex items-center justify-between gap-4">
                <div className="space-y-2">
                    <div className="h-3 w-32 rounded-full bg-silver-200" />
                    <div className="h-2.5 w-24 rounded-full bg-silver-100" />
                </div>
                <div className="h-6 w-24 rounded-full bg-silver-100" />
            </div>
            <div className="mt-5 flex gap-3">
                <div className="h-16 w-14 rounded-lg bg-silver-100" />
                <div className="flex-1 space-y-2 py-1">
                    <div className="h-2.5 w-1/3 rounded-full bg-silver-100" />
                    <div className="h-3.5 w-2/3 rounded-full bg-silver-200" />
                </div>
            </div>
        </div>
    );
}

export function AccountOrdersPage() {
    usePageTitle('Riwayat transaksi');
    const [orders, setOrders] = useState<Paginated<Order> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [status, setStatus] = useState<'all' | OrderStatus>('all');
    const [searchInput, setSearchInput] = useState('');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<Paginated<Order>>(
            `/orders${queryString({
                status: status === 'all' ? null : status,
                q: query || null,
                page,
                per_page: 8,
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
    }, [status, query, page, reloadKey]);

    const hasActiveFilters = status !== 'all' || query !== '';
    const resetFilters = () => {
        setStatus('all');
        setSearchInput('');
        setQuery('');
        setPage(1);
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        setQuery(searchInput.trim());
        setPage(1);
    };

    return (
        <AccountLayout
            eyebrow="Transaksi Anda"
            title="Riwayat pesanan"
            description="Pantau status, pembayaran, dan perjalanan setiap koleksi yang Anda pesan."
        >
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <form onSubmit={submitSearch} className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-400" />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Cari nomor pesanan…"
                        aria-label="Cari nomor pesanan"
                        className="w-full rounded-xl border border-silver-300 bg-white py-3 pl-10 pr-10 text-xs text-navy outline-none transition placeholder:text-silver-500 focus:border-aqua-dark focus:ring-4 focus:ring-aqua/15"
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
                <Link to="/shop" className={buttonStyles({ variant: 'outline', size: 'sm', className: 'shrink-0' })}>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Belanja lagi
                </Link>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {statusFilters.map((filter) => (
                    <button
                        key={filter.value}
                        type="button"
                        onClick={() => {
                            setStatus(filter.value);
                            setPage(1);
                        }}
                        className={clsx(
                            'shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.08em] transition',
                            status === filter.value
                                ? 'border-navy bg-navy text-white'
                                : 'border-silver-300 bg-white text-silver-600 hover:border-navy hover:text-navy',
                        )}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-silver-500">
                    {loading && !orders ? 'Memuat pesanan…' : `${orders?.meta.total ?? 0} pesanan`}
                </p>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="text-[9px] font-bold uppercase tracking-[0.08em] text-aqua-dark underline decoration-aqua/40 underline-offset-4 hover:text-navy"
                    >
                        Reset filter
                    </button>
                )}
            </div>

            <div className="mt-4">
                {error ? (
                    <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                ) : loading && !orders ? (
                    <div className="space-y-3">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <OrderSkeleton key={index} />
                        ))}
                    </div>
                ) : orders && orders.data.length === 0 ? (
                    <EmptyState
                        icon={<ClipboardList className="h-6 w-6" />}
                        title={hasActiveFilters ? 'Pesanan tidak ditemukan' : 'Belum ada pesanan'}
                        description={
                            hasActiveFilters
                                ? 'Coba status atau nomor pesanan lain.'
                                : 'Saat Anda membuat pesanan, seluruh detailnya akan tampil di sini.'
                        }
                        action={
                            hasActiveFilters ? (
                                <Button variant="outline" onClick={resetFilters}>
                                    Reset filter
                                </Button>
                            ) : (
                                <Link to="/shop" className={buttonStyles({ variant: 'primary' })}>
                                    Jelajahi koleksi
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            )
                        }
                    />
                ) : orders ? (
                    <div className={clsx('space-y-3 transition-opacity', loading && 'opacity-60')}>
                        {orders.data.map((order) => {
                            const itemCount =
                                order.items_count ??
                                order.items?.reduce((total, item) => total + item.quantity, 0) ??
                                0;
                            const visibleItems = order.items?.slice(0, 2) ?? [];
                            const extraCount = Math.max(0, (order.items?.length ?? 0) - visibleItems.length);

                            return (
                                <article
                                    key={order.id}
                                    className="overflow-hidden rounded-2xl border border-silver-200 bg-white transition hover:border-silver-300 hover:shadow-soft"
                                >
                                    <div className="flex flex-col gap-3 border-b border-silver-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-silver-50 text-navy">
                                                <ClipboardList className="h-4 w-4" />
                                            </span>
                                            <div>
                                                <Link
                                                    to={`/akun/pesanan/${order.order_number}`}
                                                    className="text-sm font-extrabold tracking-[0.02em] text-navy transition hover:text-aqua-dark"
                                                >
                                                    {order.order_number}
                                                </Link>
                                                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-silver-500">
                                                    <CalendarDays className="h-3 w-3" />
                                                    {formatDate(order.created_at)}
                                                    <span className="text-silver-300">·</span>
                                                    {order.payment_method_label}
                                                </p>
                                            </div>
                                        </div>
                                        <OrderStatusBadge status={order.status} />
                                    </div>

                                    <div className="grid gap-5 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                                        <div className="min-w-0 space-y-3">
                                            {visibleItems.map((item) => (
                                                <div key={item.id} className="flex items-center gap-3">
                                                    <Link
                                                        to={`/produk/${item.product_slug}`}
                                                        className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-silver-100"
                                                    >
                                                        <img
                                                            src={item.image_url}
                                                            alt={item.product_name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </Link>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-semibold text-navy">
                                                            {item.product_name}
                                                        </p>
                                                        <p className="mt-0.5 text-[10px] text-silver-500">
                                                            {item.quantity} × {formatIDR(item.unit_price)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                            {extraCount > 0 && (
                                                <p className="text-[10px] font-semibold text-silver-500">
                                                    +{extraCount} produk lainnya
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-end justify-between gap-5 border-t border-silver-100 pt-3 sm:block sm:border-0 sm:pt-0 sm:text-right">
                                            <div>
                                                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-silver-400">
                                                    Total · {itemCount} item
                                                </p>
                                                <p className="mt-1 text-base font-extrabold text-navy">
                                                    {formatIDR(order.total)}
                                                </p>
                                            </div>
                                            <Link
                                                to={`/akun/pesanan/${order.order_number}`}
                                                className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-navy transition hover:text-aqua-dark sm:mt-3"
                                            >
                                                Lihat detail
                                                <ChevronRight className="h-3.5 w-3.5" />
                                            </Link>
                                        </div>
                                    </div>

                                    {order.status === 'pending_payment' && (
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-100 bg-amber-50/70 px-5 py-2.5">
                                            <p className="flex items-center gap-1.5 text-[10px] font-medium text-amber-800">
                                                <Clock3 className="h-3.5 w-3.5" />
                                                Pesanan menunggu konfirmasi pembayaran.
                                            </p>
                                            <Link
                                                to={`/akun/pesanan/${order.order_number}`}
                                                className="text-[9px] font-bold uppercase tracking-[0.08em] text-amber-900 underline underline-offset-4"
                                            >
                                                Lihat instruksi
                                            </Link>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                ) : null}
            </div>

            {orders && orders.meta.last_page > 1 && (
                <div className="mt-8 flex flex-col items-center gap-3">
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

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-silver-200 bg-silver-50/60 p-4">
                <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-aqua-dark" />
                <p className="text-[10px] leading-relaxed text-silver-500">
                    Status pesanan dapat berubah setelah admin memverifikasi pembayaran. Hubungi layanan pelanggan
                    dengan menyertakan nomor pesanan jika Anda memerlukan bantuan.
                </p>
            </div>
        </AccountLayout>
    );
}
