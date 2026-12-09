import { Link } from 'react-router-dom';
import {
    ArrowRight,
    LockKeyhole,
    ShoppingBag,
    ShieldCheck,
    Trash2,
    Truck,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatIDR } from '@/lib/format';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useState } from 'react';
import { clsx } from 'clsx';

const FREE_SHIPPING_THRESHOLD = 5_000_000;

export function CartPage() {
    usePageTitle('Keranjang');
    const { items, count, subtotal, updateQuantity, removeItem, clearCart } = useCart();
    const [confirmClear, setConfirmClear] = useState(false);

    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

    return (
        <div>
            <div className="border-b border-silver-200 bg-shell">
                <div className="container-page py-5">
                    <Breadcrumbs items={[{ label: 'Keranjang' }]} />
                </div>
            </div>

            <section className="container-page py-10 md:py-14">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <span className="eyebrow text-aqua-dark">Pilihan Anda</span>
                        <h1 className="mt-3 font-display text-5xl leading-none text-navy sm:text-6xl">
                            Keranjang <span className="italic">Anda.</span>
                        </h1>
                        <p className="mt-3 text-sm text-silver-500">
                            {count > 0
                                ? `${count} item siap untuk menjadi milik Anda.`
                                : 'Belum ada jam yang dipilih. Mari mulai dari koleksi kami.'}
                        </p>
                    </div>
                    {count > 0 && (
                        <button
                            type="button"
                            onClick={() => setConfirmClear(true)}
                            className="inline-flex items-center gap-2 self-start text-[10px] font-bold uppercase tracking-[0.1em] text-silver-500 transition hover:text-rose-600 sm:self-auto"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Kosongkan keranjang
                        </button>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="mt-10 flex flex-col items-center justify-center overflow-hidden rounded-[1.75rem] border border-silver-200 bg-white px-6 py-16 text-center">
                        <div className="relative grid h-24 w-24 place-items-center">
                            <span className="absolute inset-0 rounded-full border border-aqua/25" />
                            <span className="absolute inset-3 rounded-full border border-aqua/15" />
                            <span className="grid h-14 w-14 place-items-center rounded-full bg-silver-50 text-navy">
                                <ShoppingBag className="h-6 w-6" strokeWidth={1.4} />
                            </span>
                        </div>
                        <h2 className="mt-6 font-display text-3xl text-navy">Keranjang masih tenang.</h2>
                        <p className="mt-3 max-w-md text-sm leading-7 text-silver-500">
                            Temukan jam tangan yang sesuai dengan ritme Anda. Koleksi pilihan kami siap menemani
                            setiap momen.
                        </p>
                        <div className="mt-7 flex flex-wrap justify-center gap-3">
                            <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                                Jelajahi koleksi
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link to="/faq" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                                Butuh panduan?
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
                        <div className="divide-y divide-silver-200 overflow-hidden rounded-[1.35rem] border border-silver-200 bg-white">
                            {items.map((item) => (
                                <article key={item.product_id} className="p-4 sm:p-5">
                                    <div className="flex gap-4">
                                        <Link
                                            to={`/produk/${item.slug}`}
                                            className="block h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-silver-100 sm:h-32 sm:w-24"
                                        >
                                            <img
                                                src={item.image_url}
                                                alt={item.name}
                                                className="h-full w-full object-cover transition duration-500 hover:scale-105"
                                            />
                                        </Link>

                                        <div className="flex min-w-0 flex-1 flex-col">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-silver-500">
                                                        {item.brand}
                                                    </p>
                                                    <Link
                                                        to={`/produk/${item.slug}`}
                                                        className="mt-1 block font-display text-xl leading-tight text-navy transition hover:text-navy-700 sm:text-2xl"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                    {item.stock <= 5 && (
                                                        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-600">
                                                            Sisa {item.stock} unit
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.product_id)}
                                                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-silver-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                    aria-label={`Hapus ${item.name} dari keranjang`}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <p className="mt-2 text-xs text-silver-500">{formatIDR(item.price)} / unit</p>

                                            <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                                                <QuantityStepper
                                                    size="sm"
                                                    value={item.quantity}
                                                    max={Math.max(1, item.stock)}
                                                    onChange={(value) => updateQuantity(item.product_id, value)}
                                                />
                                                <p className="text-sm font-extrabold text-navy">
                                                    {formatIDR(item.price * item.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}

                            <div className="flex flex-col gap-3 bg-silver-50/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                                <Link
                                    to="/shop"
                                    className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy"
                                >
                                    <ArrowRight className="h-3.5 w-3.5 rotate-180" />
                                    Lanjut belanja
                                </Link>
                                <p className="text-[10px] text-silver-500">Harga produk dapat berubah sebelum checkout.</p>
                            </div>
                        </div>

                        <aside className="overflow-hidden rounded-[1.35rem] border border-silver-200 bg-white lg:sticky lg:top-24">
                            <div className="border-b border-silver-200 p-5">
                                <h2 className="font-display text-2xl text-navy">Ringkasan pesanan</h2>
                            </div>

                            <div className="p-5">
                                <div className="rounded-xl border border-aqua/25 bg-aqua-soft/50 p-4">
                                    <div className="flex items-center gap-2.5">
                                        <Truck className="h-4 w-4 text-aqua-dark" />
                                        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-navy">
                                            {remainingForFreeShipping > 0
                                                ? `Gratis ongkir reguler kurang ${formatIDR(remainingForFreeShipping)} lagi`
                                                : 'Selamat! Gratis ongkir reguler'}
                                        </p>
                                    </div>
                                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
                                        <div
                                            className={clsx(
                                                'h-full rounded-full bg-aqua-dark transition-all duration-500',
                                                progress >= 100 && 'bg-emerald-500',
                                            )}
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                </div>

                                <dl className="mt-5 space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <dt className="text-silver-600">Subtotal ({count} item)</dt>
                                        <dd className="font-bold text-navy">{formatIDR(subtotal)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <dt className="text-silver-600">Pengiriman</dt>
                                        <dd className="text-[10px] font-bold uppercase tracking-[0.06em] text-silver-500">
                                            Dihitung saat checkout
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-silver-200 pt-3">
                                        <dt className="text-xs font-bold uppercase tracking-[0.08em] text-navy">
                                            Total sementara
                                        </dt>
                                        <dd className="text-lg font-extrabold text-navy">{formatIDR(subtotal)}</dd>
                                    </div>
                                </dl>

                                <Link
                                    to="/checkout"
                                    className={buttonStyles({ variant: 'primary', size: 'lg', className: 'mt-5 w-full' })}
                                >
                                    Lanjut ke checkout
                                    <ArrowRight className="h-4 w-4" />
                                </Link>

                                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-silver-500">
                                    <LockKeyhole className="h-3.5 w-3.5" />
                                    Transaksi aman dan terenkripsi
                                </div>
                            </div>

                            <div className="flex items-start gap-3 border-t border-silver-200 bg-silver-50/60 p-5">
                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-aqua-dark" />
                                <p className="text-[10px] leading-relaxed text-silver-600">
                                    Setiap jam dikurasi dan diperiksa sebelum dikirim. Butuh bantuan? Tim kami siap
                                    membantu proses Anda.
                                </p>
                            </div>
                        </aside>
                    </div>
                )}
            </section>

            <Modal
                open={confirmClear}
                onClose={() => setConfirmClear(false)}
                title="Kosongkan keranjang?"
                description="Semua pilihan yang belum dipesan akan dihapus dari keranjang."
                size="sm"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                            Batal
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => {
                                clearCart();
                                setConfirmClear(false);
                            }}
                        >
                            Ya, kosongkan
                        </Button>
                    </div>
                }
            >
                <p className="text-sm leading-relaxed text-silver-600">
                    Anda dapat memilih kembali koleksi kapan saja. Lanjutkan jika ingin memulai dengan pilihan baru.
                </p>
            </Modal>
        </div>
    );
}
