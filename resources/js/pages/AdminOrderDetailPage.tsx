import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowLeft,
    Check,
    ChevronRight,
    Clock3,
    Copy,
    CreditCard,
    Mail,
    MapPin,
    Package,
    Phone,
    Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Order, OrderStatus } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate, formatDateTime, formatIDR } from '@/lib/format';
import { ORDER_STATUS_META } from '@/lib/constants';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { PageLoader } from '@/components/ui/Loading';
import { ErrorState } from '@/components/ui/ErrorState';
import { Textarea } from '@/components/ui/Form';
import { clsx } from 'clsx';

const paymentStatusLabel: Record<string, string> = {
    unpaid: 'Belum dibayar',
    paid: 'Sudah dibayar',
    refunded: 'Dana dikembalikan',
};

export function AdminOrderDetailPage() {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('');
    const [note, setNote] = useState('');
    const [updating, setUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);

    usePageTitle(order ? `Admin · ${order.order_number}` : 'Admin · Detail pesanan');

    useEffect(() => {
        if (!orderNumber) return;

        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<{ data: Order }>(`/admin/orders/${orderNumber}`)
            .then((response) => {
                if (!mounted) return;
                setOrder(response.data);
                setSelectedStatus(response.data.available_statuses?.[0]?.value ?? '');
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
    }, [orderNumber, reloadKey]);

    const applyStatus = async () => {
        if (!order || !selectedStatus) return;

        setUpdating(true);
        setUpdateError(null);

        try {
            const response = await api.patch<{ data: Order }>(`/admin/orders/${order.order_number}/status`, {
                status: selectedStatus,
                note: note.trim() || null,
            });
            setOrder(response.data);
            setSelectedStatus(response.data.available_statuses?.[0]?.value ?? '');
            setNote('');
            setConfirmOpen(false);
            toast.success('Status pesanan diperbarui');
        } catch (err) {
            if (err instanceof ApiError) {
                setUpdateError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setUpdateError(err.message);
            } else {
                setUpdateError('Status tidak berhasil diperbarui.');
            }
        } finally {
            setUpdating(false);
        }
    };

    const submitStatus = (event: FormEvent) => {
        event.preventDefault();
        if (!selectedStatus) return;

        if (selectedStatus === 'cancelled' || selectedStatus === 'refunded') {
            setConfirmOpen(true);
            return;
        }

        void applyStatus();
    };

    const copyOrderNumber = async () => {
        if (!order) return;
        try {
            await navigator.clipboard.writeText(order.order_number);
            toast.success('Nomor pesanan disalin');
        } catch {
            toast.error('Tidak dapat menyalin nomor pesanan');
        }
    };

    if (loading && !order) {
        return (
            <>
                <AdminPageHeader eyebrow="Pesanan" title={orderNumber ?? 'Detail pesanan'} />
                <PageLoader label="Memuat pesanan…" />
            </>
        );
    }

    if (error || !order) {
        return (
            <>
                <AdminPageHeader
                    eyebrow="Pesanan"
                    title={orderNumber ?? 'Detail pesanan'}
                    actions={
                        <Link
                            to="/admin/pesanan"
                            className="inline-flex items-center gap-2 rounded-full border border-silver-300 bg-white px-4 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-navy"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Semua pesanan
                        </Link>
                    }
                />
                <ErrorState message={error ?? 'Pesanan tidak ditemukan.'} onRetry={() => setReloadKey((key) => key + 1)} />
            </>
        );
    }

    const histories = [...(order.histories ?? [])].reverse();
    const statusOptions = order.available_statuses ?? [];

    return (
        <>
            <AdminPageHeader
                eyebrow={`${formatDate(order.created_at)} · ${order.payment_method_label}`}
                title={order.order_number}
                description={`${order.customer_name} · ${order.customer_email}`}
                actions={
                    <>
                        <OrderStatusBadge status={order.status} />
                        <button
                            type="button"
                            onClick={copyOrderNumber}
                            className="grid h-9 w-9 place-items-center rounded-full border border-silver-300 bg-white text-silver-500 transition hover:border-navy hover:text-navy"
                            aria-label="Salin nomor pesanan"
                        >
                            <Copy className="h-3.5 w-3.5" />
                        </button>
                        <Link
                            to="/admin/pesanan"
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-silver-300 bg-white px-3.5 text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:border-navy"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali
                        </Link>
                    </>
                }
            />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="space-y-5">
                    {statusOptions.length > 0 ? (
                        <form onSubmit={submitStatus} className="rounded-2xl border border-silver-200 bg-white">
                            <div className="flex items-start gap-3 border-b border-silver-200 px-5 py-4">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy text-white">
                                    <ChevronRight className="h-4 w-4" />
                                </span>
                                <div>
                                    <h2 className="font-display text-xl text-navy">Perbarui status</h2>
                                    <p className="mt-0.5 text-[10px] leading-relaxed text-silver-500">
                                        {ORDER_STATUS_META[order.status].description}
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-3 p-5">
                                <div className="flex flex-wrap gap-2">
                                    {statusOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setSelectedStatus(option.value)}
                                            className={clsx(
                                                'rounded-full border px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.06em] transition',
                                                selectedStatus === option.value
                                                    ? 'border-navy bg-navy text-white'
                                                    : 'border-silver-300 bg-white text-silver-600 hover:border-navy hover:text-navy',
                                            )}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                                <div>
                                    <label
                                        htmlFor="status-note"
                                        className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500"
                                    >
                                        Catatan perubahan (opsional)
                                    </label>
                                    <Textarea
                                        id="status-note"
                                        rows={2}
                                        maxLength={255}
                                        value={note}
                                        onChange={(event) => setNote(event.target.value)}
                                        placeholder="Contoh: Pembayaran telah diverifikasi melalui transfer BCA."
                                        className="mt-2 text-xs"
                                    />
                                </div>
                                {updateError && (
                                    <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[10px] leading-relaxed text-rose-700">
                                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                        {updateError}
                                    </div>
                                )}
                                <div className="flex justify-end">
                                    <Button type="submit" loading={updating} disabled={!selectedStatus || updating} size="sm">
                                        <Check className="h-3.5 w-3.5" />
                                        Terapkan status
                                    </Button>
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="rounded-2xl border border-silver-200 bg-white px-5 py-4">
                            <p className="flex items-center gap-2 text-[11px] font-semibold text-silver-600">
                                <Check className="h-4 w-4 text-emerald-500" />
                                Tidak ada perubahan status lanjutan untuk pesanan ini.
                            </p>
                        </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-silver-200 bg-white p-5">
                            <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                <MapPin className="h-3.5 w-3.5 text-aqua-dark" />
                                Alamat pengiriman
                            </p>
                            <p className="mt-3 text-xs font-bold text-navy">{order.customer_name}</p>
                            <p className="mt-1 text-[10px] text-silver-500">{order.customer_phone}</p>
                            <p className="mt-2 text-[11px] leading-relaxed text-silver-600">
                                {order.address}
                                <br />
                                {order.city}, {order.province} {order.postal_code}
                            </p>
                            {order.notes && (
                                <p className="mt-3 rounded-lg bg-amber-50 px-2.5 py-2 text-[9px] leading-relaxed text-amber-800">
                                    Catatan: {order.notes}
                                </p>
                            )}
                        </div>

                        <div className="rounded-2xl border border-silver-200 bg-white p-5">
                            <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                <Truck className="h-3.5 w-3.5 text-aqua-dark" />
                                Pengiriman
                            </p>
                            <dl className="mt-3 space-y-2.5 text-[10px]">
                                <div className="flex justify-between gap-3">
                                    <dt className="text-silver-500">Metode</dt>
                                    <dd className="font-semibold text-navy">{order.shipping_method_label}</dd>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <dt className="text-silver-500">Biaya</dt>
                                    <dd className="font-semibold text-navy">
                                        {order.shipping_cost === 0 ? 'Gratis' : formatIDR(order.shipping_cost)}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <dt className="text-silver-500">Email</dt>
                                    <dd className="max-w-[10rem] truncate font-semibold text-navy">
                                        {order.customer_email}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                        <div className="flex items-center gap-2 border-b border-silver-200 px-5 py-4">
                            <Package className="h-4 w-4 text-aqua-dark" />
                            <h2 className="font-display text-xl text-navy">Produk pesanan</h2>
                        </div>
                        <div className="divide-y divide-silver-100">
                            {order.items?.map((item) => (
                                <div key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                                    <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-silver-100">
                                        <img
                                            src={item.image_url}
                                            alt={item.product_name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            to={`/produk/${item.product_slug}`}
                                            className="block truncate text-[11px] font-semibold text-navy hover:text-aqua-dark"
                                        >
                                            {item.product_name}
                                        </Link>
                                        <p className="mt-0.5 text-[9px] text-silver-400">
                                            {item.sku} · {formatIDR(item.unit_price)} × {item.quantity}
                                        </p>
                                    </div>
                                    <p className="text-[10px] font-bold text-navy">{formatIDR(item.line_total)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-silver-200 bg-white p-5">
                        <h2 className="font-display text-xl text-navy">Riwayat status</h2>
                        <ol className="mt-4 space-y-0">
                            {histories.map((history, index) => (
                                <li key={history.id} className="relative flex gap-3 pb-4 last:pb-0">
                                    {index < histories.length - 1 && (
                                        <span className="absolute left-[5px] top-3 h-full w-px bg-silver-200" />
                                    )}
                                    <span className="relative mt-1 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white bg-aqua-dark ring-1 ring-aqua/30" />
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-[10px] font-bold text-navy">{history.status_label}</p>
                                            <span className="text-[8px] text-silver-400">
                                                {formatDateTime(history.created_at)}
                                            </span>
                                        </div>
                                        {history.note && (
                                            <p className="mt-0.5 text-[9px] leading-relaxed text-silver-500">
                                                {history.note}
                                            </p>
                                        )}
                                        {history.changed_by && (
                                            <p className="mt-0.5 text-[8px] text-silver-400">
                                                oleh {history.changed_by}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>

                <aside className="space-y-4 xl:sticky xl:top-24">
                    <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                        <div className="bg-navy px-5 py-4 text-white">
                            <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em] text-aqua">
                                <CreditCard className="h-3.5 w-3.5" />
                                Ringkasan
                            </p>
                            <p className="mt-3 text-2xl font-extrabold">{formatIDR(order.total)}</p>
                            <p className="mt-1 text-[9px] uppercase tracking-[0.1em] text-white/40">
                                {order.payment_method_label} · {paymentStatusLabel[order.payment_status]}
                            </p>
                        </div>
                        <dl className="space-y-2 px-5 py-4 text-[10px]">
                            <div className="flex justify-between gap-3">
                                <dt className="text-silver-500">Subtotal</dt>
                                <dd className="font-semibold text-navy">{formatIDR(order.subtotal)}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-silver-500">Pengiriman</dt>
                                <dd className="font-semibold text-navy">
                                    {order.shipping_cost === 0 ? 'Gratis' : formatIDR(order.shipping_cost)}
                                </dd>
                            </div>
                            {order.discount_amount > 0 && (
                                <div className="flex justify-between gap-3">
                                    <dt className="text-silver-500">Diskon</dt>
                                    <dd className="font-semibold text-emerald-600">
                                        −{formatIDR(order.discount_amount)}
                                    </dd>
                                </div>
                            )}
                            <div className="flex justify-between gap-3 border-t border-silver-200 pt-2">
                                <dt className="font-bold text-navy">Total</dt>
                                <dd className="font-extrabold text-navy">{formatIDR(order.total)}</dd>
                            </div>
                        </dl>
                        <div className="border-t border-silver-100 px-5 py-3 text-[9px] text-silver-400">
                            Dibuat {formatDateTime(order.created_at)}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-silver-200 bg-white p-5">
                        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">Pelanggan</p>
                        <div className="mt-3 flex items-center gap-3">
                            <span className="grid h-9 w-9 place-items-center rounded-full bg-silver-50 text-[10px] font-bold text-navy">
                                {order.customer_name.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-bold text-navy">{order.customer_name}</p>
                                <p className="truncate text-[9px] text-silver-400">{order.customer_email}</p>
                            </div>
                        </div>
                        <div className="mt-3 space-y-2 border-t border-silver-100 pt-3 text-[9px]">
                            <a
                                href={`mailto:${order.customer_email}`}
                                className="flex items-center gap-2 text-silver-600 hover:text-navy"
                            >
                                <Mail className="h-3 w-3 text-aqua-dark" />
                                Kirim email
                            </a>
                            <a
                                href={`tel:${order.customer_phone.replace(/\s/g, '')}`}
                                className="flex items-center gap-2 text-silver-600 hover:text-navy"
                            >
                                <Phone className="h-3 w-3 text-aqua-dark" />
                                {order.customer_phone}
                            </a>
                        </div>
                    </div>

                    <div className="rounded-xl border border-silver-200 bg-silver-50/60 p-4">
                        <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-silver-500">
                            <Clock3 className="h-3 w-3" />
                            Terakhir diperbarui
                        </p>
                        <p className="mt-1.5 text-[10px] font-semibold text-navy">
                            {formatDateTime(order.updated_at)}
                        </p>
                    </div>
                </aside>
            </div>

            <Modal
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                title={selectedStatus === 'cancelled' ? 'Batalkan pesanan?' : 'Proses pengembalian dana?'}
                description="Tindakan ini akan tercatat pada riwayat pesanan."
                size="sm"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={updating}>
                            Kembali
                        </Button>
                        <Button
                            variant={selectedStatus === 'cancelled' ? 'danger' : 'primary'}
                            loading={updating}
                            onClick={applyStatus}
                        >
                            {selectedStatus === 'cancelled' ? 'Ya, batalkan' : 'Ya, proses refund'}
                        </Button>
                    </div>
                }
            >
                <p className="text-sm leading-relaxed text-silver-600">
                    {selectedStatus === 'cancelled'
                        ? 'Stok produk akan dikembalikan otomatis dan pesanan tidak dapat dipulihkan.'
                        : 'Status pembayaran akan ditandai sebagai dana dikembalikan. Pastikan proses refund sudah dikonfirmasi.'}
                </p>
                {updateError && (
                    <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700">
                        {updateError}
                    </p>
                )}
            </Modal>
        </>
    );
}
