import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowRight,
    Check,
    Copy,
    CreditCard,
    MapPin,
    PackageCheck,
    ShieldCheck,
    Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { Order } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatIDR, formatDateTime } from '@/lib/format';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { SplashWater } from '@/components/ui/SplashWater';
import { Button, buttonStyles } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/Loading';
import { ErrorState } from '@/components/ui/ErrorState';

export function OrderConfirmationPage() {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const navigate = useNavigate();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    usePageTitle('Pesanan diterima');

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

    if (loading) {
        return (
            <div className="container-page py-20">
                <PageLoader label="Menyiapkan pesanan Anda…" />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="container-page max-w-3xl py-20">
                <ErrorState message={error ?? 'Pesanan tidak ditemukan.'} onRetry={() => setReloadKey((key) => key + 1)} />
                <div className="mt-6 text-center">
                    <Button variant="outline" onClick={() => navigate('/akun/pesanan')}>
                        Ke riwayat pesanan
                    </Button>
                </div>
            </div>
        );
    }

    const firstName = order.customer_name.split(' ')[0];
    const isCod = order.payment_method === 'cod';
    const nextSteps = isCod
        ? [
              { title: 'Pesanan dibuat', text: 'Kami sudah menerima pesanan COD Anda.', done: true },
              { title: 'Pesanan disiapkan', text: 'Tim kami menyiapkan dan memeriksa jam Anda.', done: false },
              { title: 'Dikirim', text: 'Kurir membawa pesanan ke alamat Anda.', done: false },
              { title: 'Dibayar & diterima', text: 'Bayar langsung kepada kurir saat tiba.', done: false },
          ]
        : [
              { title: 'Pesanan dibuat', text: 'Kami sudah menerima pesanan Anda.', done: true },
              { title: 'Verifikasi pembayaran', text: 'Admin akan memverifikasi pembayaran Anda.', done: false },
              { title: 'Pesanan disiapkan', text: 'Jam diperiksa dan dikemas dengan aman.', done: false },
              { title: 'Dikirim', text: 'Pesanan dikirim sesuai metode pilihan.', done: false },
          ];

    const paymentNote = isCod
        ? 'Tidak perlu pembayaran sekarang. Siapkan pembayaran saat kurir tiba.'
        : 'Hubungi admin melalui halaman detail pesanan untuk instruksi pembayaran. Pembayaran akan diverifikasi secara manual sebelum pesanan diproses.';

    const copyOrderNumber = async () => {
        try {
            await navigator.clipboard.writeText(order.order_number);
            toast.success('Nomor pesanan disalin');
        } catch {
            toast.error('Tidak dapat menyalin nomor pesanan');
        }
    };

    return (
        <div className="container-page py-8 md:py-12">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-navy px-6 py-12 text-center text-white sm:rounded-[2rem] sm:px-10 sm:py-16">
                <SplashWater className="inset-0 opacity-70" intensity="soft" />
                <div className="absolute inset-0 bg-grain opacity-[0.07]" />
                <div className="relative mx-auto max-w-2xl">
                    <div className="relative mx-auto grid h-20 w-20 place-items-center">
                        <span className="absolute inset-0 rounded-full border border-aqua/30 animate-ripple" />
                        <span className="absolute inset-2 rounded-full border border-aqua/20" />
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-aqua text-navy shadow-lg">
                            <Check className="h-6 w-6" strokeWidth={2.4} />
                        </span>
                    </div>

                    <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-aqua">
                        Pesanan berhasil dibuat
                    </p>
                    <h1 className="mt-4 font-display text-5xl leading-[0.98] sm:text-6xl">
                        Terima kasih, <span className="italic">{firstName}.</span>
                    </h1>
                    <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/60">
                        {isCod
                            ? 'Pesanan Anda sudah kami terima dan akan segera disiapkan.'
                            : 'Pesanan Anda sudah kami terima. Selesaikan pembayaran agar segera diproses.'}
                    </p>

                    <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur">
                        <span className="text-[10px] uppercase tracking-[0.13em] text-white/40">No. pesanan</span>
                        <span className="text-xs font-bold tracking-[0.04em] text-white">{order.order_number}</span>
                        <button
                            type="button"
                            onClick={copyOrderNumber}
                            aria-label="Salin nomor pesanan"
                            className="grid h-7 w-7 place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
                        >
                            <Copy className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        <OrderStatusBadge status={order.status} />
                        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white/70">
                            {order.payment_method_label}
                        </span>
                    </div>

                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                            to={`/akun/pesanan/${order.order_number}`}
                            className={buttonStyles({ variant: 'light', size: 'lg' })}
                        >
                            Lihat detail pesanan
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            to="/shop"
                            className={buttonStyles({
                                variant: 'ghost',
                                size: 'lg',
                                className: 'border-white/20 text-white hover:bg-white/10',
                            })}
                        >
                            Lanjut belanja
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                    <div className="flex items-center justify-between gap-4 border-b border-silver-200 px-5 py-4 sm:px-6">
                        <h2 className="font-display text-2xl text-navy">Ringkasan pesanan</h2>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-silver-500">
                            {order.items_count ?? order.items?.reduce((total, item) => total + item.quantity, 0)} item
                        </span>
                    </div>
                    <div className="divide-y divide-silver-100 px-5 sm:px-6">
                        {order.items?.map((item) => (
                            <div key={item.id} className="flex gap-4 py-4">
                                <Link
                                    to={`/produk/${item.product_slug}`}
                                    className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-silver-100"
                                >
                                    <img src={item.image_url} alt={item.product_name} className="h-full w-full object-cover" />
                                </Link>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                        {item.sku}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-navy">{item.product_name}</p>
                                    <p className="mt-1 text-[11px] text-silver-500">
                                        {item.quantity} × {formatIDR(item.unit_price)}
                                    </p>
                                </div>
                                <p className="shrink-0 text-xs font-bold text-navy">{formatIDR(item.line_total)}</p>
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2.5 border-t border-silver-200 bg-silver-50/50 px-5 py-4 text-xs sm:px-6">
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
                        <div className="flex items-end justify-between border-t border-silver-200 pt-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-navy">Total</span>
                            <span className="text-lg font-extrabold text-navy">{formatIDR(order.total)}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="rounded-2xl border border-silver-200 bg-white p-5 sm:p-6">
                        <h2 className="font-display text-2xl text-navy">Langkah berikutnya</h2>
                        <ol className="mt-5 space-y-4">
                            {nextSteps.map((step, index) => (
                                <li key={step.title} className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <span
                                            className={
                                                step.done
                                                    ? 'grid h-7 w-7 place-items-center rounded-full bg-aqua-soft text-aqua-dark'
                                                    : 'grid h-7 w-7 place-items-center rounded-full border border-silver-300 bg-white text-[9px] font-bold text-silver-400'
                                            }
                                        >
                                            {step.done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                                        </span>
                                        {index < nextSteps.length - 1 && <span className="mt-1 h-7 w-px bg-silver-200" />}
                                    </div>
                                    <div className="pb-1">
                                        <p className={step.done ? 'text-xs font-bold text-navy' : 'text-xs font-semibold text-silver-600'}>
                                            {step.title}
                                        </p>
                                        <p className="mt-1 text-[10px] leading-relaxed text-silver-500">{step.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="rounded-2xl border border-aqua/25 bg-aqua-soft/50 p-5">
                        <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-aqua-dark" />
                            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                                {order.payment_method_label}
                            </p>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-silver-600">{paymentNote}</p>
                        <p className="mt-3 text-[10px] text-silver-500">
                            Dibuat {formatDateTime(order.created_at)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="flex items-start gap-3 rounded-2xl border border-silver-200 bg-white p-5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua-dark" />
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy">Dikirim ke</p>
                        <p className="mt-1.5 text-[11px] font-semibold text-navy">
                            {order.customer_name} · {order.customer_phone}
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-silver-500">
                            {order.address}, {order.city}, {order.province} {order.postal_code}
                        </p>
                    </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-silver-200 bg-white p-5">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-aqua-dark" />
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy">Pengiriman</p>
                        <p className="mt-1.5 text-[11px] font-semibold text-navy">{order.shipping_method_label}</p>
                        <p className="mt-1 text-[10px] leading-relaxed text-silver-500">
                            {order.shipping_cost === 0 ? 'Gratis ongkir reguler' : formatIDR(order.shipping_cost)}
                        </p>
                    </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-silver-200 bg-white p-5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-aqua-dark" />
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy">Bantuan pesanan</p>
                        <a
                            href="mailto:halo@silvershop.id"
                            className="mt-1.5 block text-[11px] font-semibold text-navy underline decoration-aqua underline-offset-4"
                        >
                            halo@silvershop.id
                        </a>
                        <p className="mt-1 text-[10px] leading-relaxed text-silver-500">
                            Sertakan nomor pesanan saat menghubungi kami.
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-silver-500">
                <PackageCheck className="h-4 w-4 text-aqua-dark" />
                Terima kasih telah memilih Silver Shop.
            </div>
        </div>
    );
}
