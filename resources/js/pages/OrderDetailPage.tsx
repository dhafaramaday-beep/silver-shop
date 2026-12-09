import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowLeft,
    CalendarDays,
    Check,
    CircleHelp,
    Clock3,
    Copy,
    CreditCard,
    Mail,
    MapPin,
    Package,
    ShieldCheck,
    Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Order } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDateTime, formatIDR } from '@/lib/format';
import { ORDER_STATUS_META, ORDER_STEPS, PAYMENT_INSTRUCTIONS } from '@/lib/constants';
import { AccountLayout } from '@/components/account/AccountLayout';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { PageLoader } from '@/components/ui/Loading';
import { ErrorState } from '@/components/ui/ErrorState';
import { clsx } from 'clsx';

function StatusProgress({ order }: { order: Order }) {
    const currentStep = ORDER_STEPS.findIndex((step) => step.status === order.status);

    if (currentStep === -1) {
        return (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <div>
                    <p className="text-xs font-bold text-rose-800">{order.status_label}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-rose-700">
                        {ORDER_STATUS_META[order.status].description}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-silver-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl text-navy">Status pesanan</h2>
                <OrderStatusBadge status={order.status} />
            </div>
            <ol className="mt-7 flex">
                {ORDER_STEPS.map((step, index) => {
                    const complete = index < currentStep;
                    const active = index === currentStep;

                    return (
                        <li key={step.status} className="relative flex flex-1 flex-col items-center text-center">
                            {index < ORDER_STEPS.length - 1 && (
                                <span
                                    className={clsx(
                                        'absolute left-[calc(50%+16px)] right-[calc(-50%+16px)] top-4 h-px',
                                        complete ? 'bg-aqua-dark' : 'bg-silver-200',
                                    )}
                                />
                            )}
                            <span
                                className={clsx(
                                    'relative z-10 grid h-8 w-8 place-items-center rounded-full border text-[9px] font-bold',
                                    complete
                                        ? 'border-aqua-dark bg-aqua-soft text-aqua-dark'
                                        : active
                                          ? 'border-navy bg-navy text-white ring-4 ring-navy/10'
                                          : 'border-silver-300 bg-white text-silver-400',
                                )}
                            >
                                {complete ? <Check className="h-3.5 w-3.5" /> : index + 1}
                            </span>
                            <span
                                className={clsx(
                                    'mt-2 max-w-[5.5rem] text-[8px] font-bold uppercase leading-tight tracking-[0.06em] sm:text-[9px]',
                                    active ? 'text-navy' : complete ? 'text-silver-600' : 'text-silver-400',
                                )}
                            >
                                {step.label}
                            </span>
                        </li>
                    );
                })}
            </ol>
            <p className="mt-5 border-t border-silver-100 pt-4 text-center text-[11px] text-silver-500">
                {ORDER_STATUS_META[order.status].description}
            </p>
        </div>
    );
}

export function OrderDetailPage() {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState<string | null>(null);

    usePageTitle(order ? `Pesanan ${order.order_number}` : 'Detail pesanan');

    useEffect(() => {
        if (!orderNumber) return;

        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<{ data: Order }>(`/orders/${orderNumber}`)
            .then((response) => {
                if (mounted) setOrder(response.data);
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

    const cancelOrder = async () => {
        if (!order) return;

        setCancelling(true);
        setCancelError(null);

        try {
            const response = await api.post<{ data: Order }>(`/orders/${order.order_number}/cancel`);
            setOrder(response.data);
            setCancelOpen(false);
            toast.success('Pesanan berhasil dibatalkan');
        } catch (err) {
            if (err instanceof ApiError) {
                setCancelError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setCancelError(err.message);
            } else {
                setCancelError('Pesanan tidak dapat dibatalkan saat ini.');
            }
        } finally {
            setCancelling(false);
        }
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
            <AccountLayout eyebrow="Detail pesanan" title={orderNumber ?? 'Detail pesanan'}>
                <PageLoader label="Memuat detail pesanan…" />
            </AccountLayout>
        );
    }

    if (error || !order) {
        return (
            <AccountLayout
                eyebrow="Detail pesanan"
                title={orderNumber ?? 'Detail pesanan'}
                actions={
                    <Link
                        to="/akun/pesanan"
                        className="inline-flex items-center gap-2 rounded-full border border-silver-300 bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-navy"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Riwayat pesanan
                    </Link>
                }
            >
                <ErrorState message={error ?? 'Pesanan tidak ditemukan.'} onRetry={() => setReloadKey((key) => key + 1)} />
            </AccountLayout>
        );
    }

    const payment =
        order.payment_method !== 'cod'
            ? PAYMENT_INSTRUCTIONS[order.payment_method]
            : PAYMENT_INSTRUCTIONS.cod;
    const histories = [...(order.histories ?? [])].reverse();
    const canCancel = order.status === 'pending_payment';
    const paymentStatusLabel =
        order.payment_status === 'paid'
            ? 'Sudah dibayar'
            : order.payment_status === 'refunded'
              ? 'Dana dikembalikan'
              : 'Belum dibayar';

    return (
        <AccountLayout
            eyebrow="Detail pesanan"
            title={order.order_number}
            description={`Dibuat ${formatDateTime(order.created_at)} · ${order.payment_method_label} · ${order.shipping_method_label}`}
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
                        to="/akun/pesanan"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-silver-300 bg-white px-3.5 text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:border-navy"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali
                    </Link>
                </>
            }
        >
            <div className="space-y-4">
                <StatusProgress order={order} />

                {order.notes && (
                    <div className="rounded-xl border border-silver-200 bg-silver-50/60 px-4 py-3">
                        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">Catatan pesanan</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-silver-600">{order.notes}</p>
                    </div>
                )}

                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_315px]">
                    <div className="space-y-4">
                        <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                            <div className="flex items-center gap-2.5 border-b border-silver-200 px-5 py-4">
                                <Package className="h-4 w-4 text-aqua-dark" />
                                <h2 className="font-display text-xl text-navy">Produk dalam pesanan</h2>
                            </div>
                            <div className="divide-y divide-silver-100 px-5">
                                {order.items?.map((item) => (
                                    <div key={item.id} className="flex gap-3 py-4">
                                        <Link
                                            to={`/produk/${item.product_slug}`}
                                            className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-silver-100"
                                        >
                                            <img
                                                src={item.image_url}
                                                alt={item.product_name}
                                                className="h-full w-full object-cover"
                                            />
                                        </Link>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                                {item.sku}
                                            </p>
                                            <Link
                                                to={`/produk/${item.product_slug}`}
                                                className="mt-1 block text-sm font-semibold leading-snug text-navy transition hover:text-aqua-dark"
                                            >
                                                {item.product_name}
                                            </Link>
                                            <p className="mt-1.5 text-[10px] text-silver-500">
                                                {formatIDR(item.unit_price)} × {item.quantity}
                                            </p>
                                        </div>
                                        <p className="shrink-0 text-xs font-bold text-navy">{formatIDR(item.line_total)}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="space-y-2 border-t border-silver-200 bg-silver-50/50 px-5 py-4 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-silver-500">Subtotal</span>
                                    <span className="font-semibold text-navy">{formatIDR(order.subtotal)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-silver-500">Pengiriman</span>
                                    <span className="font-semibold text-navy">
                                        {order.shipping_cost === 0 ? 'Gratis' : formatIDR(order.shipping_cost)}
                                    </span>
                                </div>
                                {order.discount_amount > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-silver-500">Diskon</span>
                                        <span className="font-semibold text-emerald-600">
                                            −{formatIDR(order.discount_amount)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex items-end justify-between border-t border-silver-200 pt-2">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-navy">
                                        Total
                                    </span>
                                    <span className="text-lg font-extrabold text-navy">{formatIDR(order.total)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl border border-silver-200 bg-white p-5">
                                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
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
                            </div>
                            <div className="rounded-2xl border border-silver-200 bg-white p-5">
                                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                                    <Truck className="h-3.5 w-3.5 text-aqua-dark" />
                                    Pengiriman
                                </p>
                                <dl className="mt-3 space-y-2 text-[10px]">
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
                                        <dt className="text-silver-500">Penerima</dt>
                                        <dd className="max-w-[9rem] truncate text-right font-semibold text-navy">
                                            {order.customer_email}
                                        </dd>
                                    </div>
                                </dl>
                                <p className="mt-3 flex items-center gap-1.5 border-t border-silver-100 pt-3 text-[9px] leading-relaxed text-silver-400">
                                    <CalendarDays className="h-3 w-3" />
                                    Estimasi dihitung setelah pembayaran diverifikasi.
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-silver-200 bg-white p-5">
                            <h2 className="font-display text-xl text-navy">Riwayat pesanan</h2>
                            {histories.length === 0 ? (
                                <p className="mt-3 text-xs text-silver-500">Belum ada riwayat status.</p>
                            ) : (
                                <ol className="mt-5 space-y-0">
                                    {histories.map((history, index) => (
                                        <li key={history.id} className="relative flex gap-3 pb-5 last:pb-0">
                                            {index < histories.length - 1 && (
                                                <span className="absolute left-[5px] top-3 h-full w-px bg-silver-200" />
                                            )}
                                            <span className="relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white bg-aqua-dark ring-1 ring-aqua/30" />
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="text-[11px] font-bold text-navy">
                                                        {history.status_label}
                                                    </p>
                                                    <span className="text-[9px] text-silver-400">
                                                        {formatDateTime(history.created_at)}
                                                    </span>
                                                </div>
                                                {history.note && (
                                                    <p className="mt-1 text-[10px] leading-relaxed text-silver-500">
                                                        {history.note}
                                                    </p>
                                                )}
                                                {history.changed_by && (
                                                    <p className="mt-1 text-[9px] text-silver-400">
                                                        oleh {history.changed_by}
                                                    </p>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    </div>

                    <aside className="space-y-4 xl:sticky xl:top-24">
                        <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                            <div className="border-b border-silver-200 bg-navy px-5 py-4 text-white">
                                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-aqua">
                                    <CreditCard className="h-3.5 w-3.5" />
                                    Pembayaran
                                </p>
                                <p className="mt-1 font-display text-2xl">{order.payment_method_label}</p>
                                <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-white/40">
                                    {paymentStatusLabel}
                                </p>
                            </div>

                            {order.status === 'pending_payment' && order.payment_method !== 'cod' ? (
                                <div className="p-5">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                                        {payment.title}
                                    </p>
                                    <ol className="mt-3 space-y-3">
                                        {payment.steps.map((step, index) => (
                                            <li key={step} className="flex gap-2.5 text-[10px] leading-relaxed text-silver-600">
                                                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-silver-100 text-[8px] font-bold text-navy">
                                                    {index + 1}
                                                </span>
                                                {step}
                                            </li>
                                        ))}
                                    </ol>
                                    <a
                                        href="mailto:halo@silvershop.id"
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-navy px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-navy-800"
                                    >
                                        <Mail className="h-3.5 w-3.5" />
                                        Hubungi admin
                                    </a>
                                </div>
                            ) : (
                                <div className="p-5">
                                    <p className="text-[11px] leading-relaxed text-silver-600">
                                        {order.payment_method === 'cod'
                                            ? 'Pembayaran dilakukan saat pesanan diterima. Siapkan pembayaran kepada kurir.'
                                            : order.payment_status === 'paid'
                                              ? 'Pembayaran telah diverifikasi. Pesanan akan diproses sesuai status terkini.'
                                              : 'Tidak ada tindakan pembayaran yang diperlukan saat ini.'}
                                    </p>
                                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-silver-50 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-silver-500">
                                        <Clock3 className="h-3.5 w-3.5" />
                                        Total {formatIDR(order.total)}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-silver-200 bg-white p-5">
                            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                                <ShieldCheck className="h-3.5 w-3.5 text-aqua-dark" />
                                Bantuan pesanan
                            </p>
                            <p className="mt-2 text-[10px] leading-relaxed text-silver-500">
                                Sertakan nomor pesanan saat menghubungi tim kami agar proses lebih cepat.
                            </p>
                            <a
                                href="mailto:halo@silvershop.id"
                                className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-navy underline decoration-aqua underline-offset-4"
                            >
                                <Mail className="h-3 w-3" />
                                halo@silvershop.id
                            </a>
                        </div>

                        {canCancel && (
                            <button
                                type="button"
                                onClick={() => {
                                    setCancelError(null);
                                    setCancelOpen(true);
                                }}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[9px] font-bold uppercase tracking-[0.08em] text-rose-700 transition hover:border-rose-300 hover:bg-rose-100"
                            >
                                Batalkan pesanan
                            </button>
                        )}

                        <Link
                            to="/faq"
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-silver-200 bg-white px-4 py-3 text-[9px] font-bold uppercase tracking-[0.08em] text-navy transition hover:border-navy"
                        >
                            <CircleHelp className="h-3.5 w-3.5" />
                            Kebijakan & bantuan
                        </Link>
                    </aside>
                </div>
            </div>

            <Modal
                open={cancelOpen}
                onClose={() => setCancelOpen(false)}
                title="Batalkan pesanan?"
                description="Pesanan hanya dapat dibatalkan sebelum pembayaran dikonfirmasi."
                size="sm"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setCancelOpen(false)} disabled={cancelling}>
                            Kembali
                        </Button>
                        <Button variant="danger" loading={cancelling} onClick={cancelOrder}>
                            Ya, batalkan
                        </Button>
                    </div>
                }
            >
                <p className="text-sm leading-relaxed text-silver-600">
                    Stok produk akan dikembalikan otomatis dan pesanan tidak dapat dipulihkan. Jika Anda sudah
                    melakukan pembayaran, hubungi admin terlebih dahulu.
                </p>
                {cancelError && (
                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {cancelError}
                    </div>
                )}
            </Modal>
        </AccountLayout>
    );
}
