import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowRight,
    ArrowUpRight,
    CircleDollarSign,
    ClipboardList,
    Package,
    ShoppingBag,
    TrendingUp,
    Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { AdminDashboardData } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate, formatIDR } from '@/lib/format';
import { ORDER_STATUS_META } from '@/lib/constants';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { ErrorState } from '@/components/ui/ErrorState';
import { buttonStyles } from '@/components/ui/Button';
import { clsx } from 'clsx';

function DashboardSkeleton() {
    return (
        <div className="animate-pulse space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-32 rounded-2xl bg-white" />
                ))}
            </div>
            <div className="grid gap-5 xl:grid-cols-[1.5fr_0.5fr]">
                <div className="h-80 rounded-2xl bg-white" />
                <div className="h-80 rounded-2xl bg-white" />
            </div>
        </div>
    );
}

export function AdminDashboardPage() {
    usePageTitle('Admin · Ringkasan');
    const [data, setData] = useState<AdminDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<AdminDashboardData>('/admin/dashboard')
            .then((response) => {
                if (mounted) setData(response);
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
    }, [reloadKey]);

    if (loading && !data) {
        return (
            <>
                <AdminPageHeader eyebrow="Control room" title="Ringkasan toko" />
                <DashboardSkeleton />
            </>
        );
    }

    if (error || !data) {
        return (
            <>
                <AdminPageHeader eyebrow="Control room" title="Ringkasan toko" />
                <ErrorState message={error ?? undefined} onRetry={() => setReloadKey((key) => key + 1)} />
            </>
        );
    }

    const { stats, revenue_series, status_counts, recent_orders, low_stock_products } = data;
    const maxRevenue = Math.max(...revenue_series.map((point) => point.revenue), 1);
    const weekRevenue = revenue_series.reduce((total, point) => total + point.revenue, 0);
    const statusTotal = status_counts.reduce((total, status) => total + status.count, 0);
    const today = new Date();

    const statCards = [
        {
            label: 'Pendapatan terverifikasi',
            value: formatIDR(stats.revenue_total),
            icon: CircleDollarSign,
            note: `Rata-rata ${formatIDR(stats.average_order_value)} per pesanan`,
            accent: 'bg-emerald-50 text-emerald-700',
        },
        {
            label: 'Total pesanan',
            value: stats.orders_total.toLocaleString('id-ID'),
            icon: ClipboardList,
            note: `${stats.orders_today} hari ini · ${stats.pending_orders} perlu perhatian`,
            accent: 'bg-blue-50 text-blue-700',
        },
        {
            label: 'Pelanggan',
            value: stats.customers_total.toLocaleString('id-ID'),
            icon: Users,
            note: 'Akun pelanggan terdaftar',
            accent: 'bg-violet-50 text-violet-700',
        },
        {
            label: 'Produk',
            value: stats.products_total.toLocaleString('id-ID'),
            icon: Package,
            note: `${stats.low_stock_count} stok rendah`,
            accent: 'bg-amber-50 text-amber-700',
        },
    ];

    return (
        <>
            <AdminPageHeader
                eyebrow={`Control room · ${formatDate(today.toISOString())}`}
                title="Ringkasan toko"
                description="Pantau performa penjualan, pesanan terbaru, dan stok yang perlu perhatian."
                actions={
                    <>
                        <Link to="/admin/pesanan" className={buttonStyles({ variant: 'primary', size: 'sm' })}>
                            <ClipboardList className="h-3.5 w-3.5" />
                            Kelola pesanan
                        </Link>
                        <Link to="/admin/produk" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                            <Package className="h-3.5 w-3.5" />
                            Produk
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => (
                    <div key={card.label} className="rounded-2xl border border-silver-200 bg-white p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                    {card.label}
                                </p>
                                <p className="mt-2 text-2xl font-extrabold tracking-tight text-navy">{card.value}</p>
                            </div>
                            <span className={clsx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', card.accent)}>
                                <card.icon className="h-4.5 w-4.5" />
                            </span>
                        </div>
                        <div className="mt-4 flex items-center gap-1.5 border-t border-silver-100 pt-3">
                            {card.label === 'Produk' && stats.low_stock_count > 0 && (
                                <AlertTriangle className="h-3 w-3 text-amber-600" />
                            )}
                            <p className="text-[9px] leading-relaxed text-silver-500">{card.note}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_0.5fr]">
                <div className="rounded-2xl border border-silver-200 bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                <TrendingUp className="h-3.5 w-3.5 text-aqua-dark" />
                                Pendapatan 7 hari
                            </p>
                            <p className="mt-2 text-2xl font-extrabold tracking-tight text-navy">{formatIDR(weekRevenue)}</p>
                        </div>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-emerald-700">
                            Status terverifikasi
                        </span>
                    </div>

                    <div className="mt-8 flex h-52 items-end gap-2 sm:gap-3">
                        {revenue_series.map((point, index) => {
                            const isToday = index === revenue_series.length - 1;
                            const height = point.revenue > 0 ? Math.max(7, (point.revenue / maxRevenue) * 100) : 3;

                            return (
                                <div key={point.date} className="group relative flex h-full flex-1 flex-col justify-end">
                                    <div
                                        className="pointer-events-none absolute left-1/2 top-0 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-navy px-2.5 py-1.5 text-[9px] font-bold text-white shadow-lg group-hover:block"
                                        style={{ bottom: `${Math.min(90, height + 5)}%` }}
                                    >
                                        {formatIDR(point.revenue)}
                                    </div>
                                    <div
                                        className={clsx(
                                            'w-full rounded-t-lg transition-all duration-300 group-hover:bg-aqua-dark',
                                            isToday ? 'bg-aqua-dark' : 'bg-navy/85',
                                        )}
                                        style={{ height: `${height}%` }}
                                        title={`${point.label}: ${formatIDR(point.revenue)}`}
                                    />
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-3 flex gap-2 border-t border-silver-100 pt-3 sm:gap-3">
                        {revenue_series.map((point, index) => (
                            <div key={point.date} className="flex-1 text-center">
                                <p
                                    className={clsx(
                                        'text-[8px] font-bold uppercase tracking-[0.05em]',
                                        index === revenue_series.length - 1 ? 'text-navy' : 'text-silver-400',
                                    )}
                                >
                                    {new Date(`${point.date}T00:00:00`).toLocaleDateString('id-ID', {
                                        weekday: 'short',
                                    })}
                                </p>
                                <p className="mt-1 hidden text-[8px] text-silver-400 sm:block">
                                    {new Date(`${point.date}T00:00:00`).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'short',
                                    })}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-silver-200 bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="font-display text-xl text-navy">Status pesanan</h2>
                        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-400">
                            {statusTotal} total
                        </span>
                    </div>
                    <div className="mt-5 space-y-3.5">
                        {status_counts.map((status) => {
                            const meta = ORDER_STATUS_META[status.status];
                            const share = statusTotal > 0 ? Math.round((status.count / statusTotal) * 100) : 0;

                            return (
                                <div key={status.status}>
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="flex items-center gap-2 text-[10px] font-semibold text-silver-600">
                                            <span className={clsx('h-1.5 w-1.5 rounded-full', meta.dot)} />
                                            {status.label}
                                        </span>
                                        <span className="text-[10px] font-bold text-navy">{status.count}</span>
                                    </div>
                                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-silver-100">
                                        <div
                                            className={clsx('h-full rounded-full', meta.dot)}
                                            style={{ width: `${share}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
                <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                    <div className="flex items-center justify-between gap-4 border-b border-silver-200 px-5 py-4 sm:px-6">
                        <h2 className="font-display text-xl text-navy">Pesanan terbaru</h2>
                        <Link
                            to="/admin/pesanan"
                            className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:text-aqua-dark"
                        >
                            Semua pesanan
                            <ArrowRight className="h-3 w-3" />
                        </Link>
                    </div>

                    {recent_orders.length === 0 ? (
                        <p className="px-5 py-10 text-center text-xs text-silver-500">Belum ada pesanan.</p>
                    ) : (
                        <div className="divide-y divide-silver-100">
                            {recent_orders.map((order) => (
                                <Link
                                    key={order.id}
                                    to={`/admin/pesanan/${order.order_number}`}
                                    className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-silver-50/70 sm:px-6"
                                >
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-silver-50 text-navy">
                                        <ShoppingBag className="h-4 w-4" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[11px] font-bold text-navy">{order.order_number}</p>
                                        <p className="mt-0.5 truncate text-[9px] text-silver-500">
                                            {order.customer_name} · {formatDate(order.created_at)}
                                        </p>
                                    </div>
                                    <div className="hidden text-right sm:block">
                                        <p className="text-[10px] font-bold text-navy">{formatIDR(order.total)}</p>
                                        <p className="mt-1 text-[8px] uppercase tracking-[0.08em] text-silver-400">
                                            {order.items_count ?? 0} item
                                        </p>
                                    </div>
                                    <OrderStatusBadge status={order.status} dot={false} className="hidden md:inline-flex" />
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-silver-400" />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-silver-200 bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-display text-xl text-navy">Stok rendah</h2>
                        <Link
                            to="/admin/produk?stock=low"
                            className="text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:text-aqua-dark"
                        >
                            Kelola
                        </Link>
                    </div>

                    {low_stock_products.length === 0 ? (
                        <p className="mt-6 rounded-xl bg-emerald-50 px-3 py-4 text-center text-[10px] font-medium text-emerald-700">
                            Semua stok dalam kondisi aman.
                        </p>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {low_stock_products.map((product) => (
                                <Link
                                    key={product.id}
                                    to={`/admin/produk?q=${encodeURIComponent(product.sku)}`}
                                    className="flex items-center gap-3 rounded-xl border border-silver-100 p-2.5 transition hover:border-silver-300"
                                >
                                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-silver-100">
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[10px] font-semibold text-navy">{product.name}</p>
                                        <p className="mt-0.5 text-[8px] uppercase tracking-[0.08em] text-silver-400">
                                            {product.sku}
                                        </p>
                                    </div>
                                    <span
                                        className={clsx(
                                            'rounded-full px-2 py-1 text-[8px] font-bold uppercase',
                                            product.stock === 0
                                                ? 'bg-rose-50 text-rose-600'
                                                : 'bg-amber-50 text-amber-700',
                                        )}
                                    >
                                        {product.stock === 0 ? 'Habis' : `${product.stock} sisa`}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}

                    <Link
                        to="/admin/produk"
                        className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-silver-200 py-2.5 text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:border-navy"
                    >
                        Semua produk
                        <ArrowRight className="h-3 w-3" />
                    </Link>
                </div>
            </div>
        </>
    );
}
