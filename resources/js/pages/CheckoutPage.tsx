import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowRight,
    Banknote,
    Check,
    ChevronLeft,
    CreditCard,
    Landmark,
    LockKeyhole,
    QrCode,
    ShieldCheck,
    ShoppingBag,
    Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { CheckoutQuote, Order } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatIDR } from '@/lib/format';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageLoader } from '@/components/ui/Loading';
import { FormField, Input, Textarea, fieldClass } from '@/components/ui/Form';
import { clsx } from 'clsx';

const steps = ['Keranjang', 'Informasi & pembayaran', 'Selesai'];

const paymentIcons = {
    bank_transfer: Landmark,
    qris: QrCode,
    cod: Banknote,
};

type PaymentValue = 'bank_transfer' | 'qris' | 'cod';
type ShippingValue = 'reguler' | 'express' | 'sameday';

interface CheckoutForm {
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    address: string;
    city: string;
    province: string;
    postal_code: string;
    notes: string;
}

export function CheckoutPage() {
    usePageTitle('Checkout');
    const navigate = useNavigate();
    const { user } = useAuth();
    const { items, clearCart } = useCart();
    const [form, setForm] = useState<CheckoutForm>({
        customer_name: user?.name ?? '',
        customer_email: user?.email ?? '',
        customer_phone: user?.phone ?? '',
        address: user?.address ?? '',
        city: user?.city ?? '',
        province: user?.province ?? '',
        postal_code: user?.postal_code ?? '',
        notes: '',
    });
    const [shippingMethod, setShippingMethod] = useState<ShippingValue>('reguler');
    const [paymentMethod, setPaymentMethod] = useState<PaymentValue>('bank_transfer');
    const [quote, setQuote] = useState<CheckoutQuote | null>(null);
    const [quoteLoading, setQuoteLoading] = useState(items.length > 0);
    const [quoteError, setQuoteError] = useState<string | null>(null);
    const [quoteRetry, setQuoteRetry] = useState(0);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const quoteSequence = useRef(0);

    const itemsKey = useMemo(
        () => JSON.stringify(items.map((item) => [item.product_id, item.quantity])),
        [items],
    );
    const cartPayload = useMemo(
        () => items.map((item) => ({ product_id: item.product_id, quantity: item.quantity })),
        [items],
    );

    useEffect(() => {
        if (items.length === 0) {
            setQuote(null);
            setQuoteLoading(false);
            return;
        }

        const sequence = ++quoteSequence.current;
        setQuoteLoading(true);
        setQuoteError(null);

        api.post<CheckoutQuote>('/checkout/quote', {
            items: cartPayload,
            shipping_method: shippingMethod,
        })
            .then((response) => {
                if (sequence === quoteSequence.current) {
                    setQuote(response);
                }
            })
            .catch((err: Error) => {
                if (sequence === quoteSequence.current) {
                    setQuoteError(err.message);
                }
            })
            .finally(() => {
                if (sequence === quoteSequence.current) {
                    setQuoteLoading(false);
                }
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [itemsKey, shippingMethod, quoteRetry]);

    const updateField = (field: keyof CheckoutForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
        setFieldErrors((current) => {
            if (!current[field]) return current;
            const next = { ...current };
            delete next[field];
            return next;
        });
    };

    const errorFor = (field: string) => fieldErrors[field]?.[0] ?? null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!quote || quote.issues.length > 0 || submitting || items.length === 0) return;

        setSubmitting(true);
        setSubmitError(null);
        setFieldErrors({});

        try {
            const response = await api.post<{ data: Order }>('/orders', {
                items: cartPayload,
                shipping_method: shippingMethod,
                payment_method: paymentMethod,
                customer_name: form.customer_name,
                customer_email: form.customer_email,
                customer_phone: form.customer_phone,
                address: form.address,
                city: form.city,
                province: form.province,
                postal_code: form.postal_code,
                notes: form.notes.trim() ? form.notes : null,
            });

            clearCart();
            toast.success('Pesanan berhasil dibuat');
            navigate(`/checkout/selesai/${response.data.order_number}`, { replace: true });
        } catch (err) {
            if (err instanceof ApiError) {
                setFieldErrors(err.errors);
                setSubmitError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setSubmitError(err.message);
            } else {
                setSubmitError('Pesanan tidak berhasil dibuat. Silakan coba lagi.');
            }
            toast.error('Periksa kembali data pesanan');
        } finally {
            setSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="container-page py-16 md:py-24">
                <EmptyState
                    icon={<ShoppingBag className="h-6 w-6" />}
                    title="Keranjang Anda kosong"
                    description="Pilih koleksi terlebih dahulu sebelum melanjutkan ke checkout."
                    action={
                        <Button onClick={() => navigate('/shop')}>
                            Jelajahi koleksi
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    }
                />
            </div>
        );
    }

    return (
        <div>
            <div className="border-b border-silver-200 bg-shell">
                <div className="container-page flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <Breadcrumbs items={[{ label: 'Keranjang', href: '/keranjang' }, { label: 'Checkout' }]} />
                    <Link
                        to="/keranjang"
                        className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-silver-500 transition hover:text-navy"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Kembali ke keranjang
                    </Link>
                </div>
            </div>

            <section className="container-page py-8 md:py-12">
                <div className="mb-8">
                    <span className="eyebrow text-aqua-dark">Langkah terakhir</span>
                    <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div>
                            <h1 className="font-display text-5xl leading-none text-navy sm:text-6xl">
                                Selesaikan <span className="italic">pesanan.</span>
                            </h1>
                            <p className="mt-3 text-sm leading-7 text-silver-600">
                                Lengkapi detail pengiriman dan pilih metode pembayaran Anda.
                            </p>
                        </div>
                        <ol className="flex items-center gap-2">
                            {steps.map((step, index) => {
                                const active = index === 1;
                                const complete = index === 0;
                                return (
                                    <li key={step} className="flex items-center gap-2">
                                        <span
                                            className={clsx(
                                                'grid h-7 w-7 place-items-center rounded-full border text-[9px] font-bold',
                                                active
                                                    ? 'border-navy bg-navy text-white'
                                                    : complete
                                                      ? 'border-aqua bg-aqua-soft text-aqua-dark'
                                                      : 'border-silver-300 bg-white text-silver-400',
                                            )}
                                        >
                                            {complete ? <Check className="h-3 w-3" /> : index + 1}
                                        </span>
                                        <span
                                            className={clsx(
                                                'hidden text-[9px] font-bold uppercase tracking-[0.09em] lg:block',
                                                active ? 'text-navy' : 'text-silver-400',
                                            )}
                                        >
                                            {step}
                                        </span>
                                        {index < steps.length - 1 && <span className="mx-1 h-px w-4 bg-silver-300" />}
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </div>

                {quoteError && !quote ? (
                    <ErrorState message={quoteError} onRetry={() => setQuoteRetry((key) => key + 1)} />
                ) : !quote ? (
                    <PageLoader label="Menghitung pesanan Anda…" />
                ) : (
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10 xl:gap-14">
                            <div className="space-y-4">
                                {submitError && (
                                    <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5">
                                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                                        <p className="text-xs leading-relaxed text-rose-700">{submitError}</p>
                                    </div>
                                )}

                                <section className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                                    <div className="flex items-start gap-4 border-b border-silver-200 px-5 py-5 sm:px-6">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                                            01
                                        </span>
                                        <div>
                                            <h2 className="font-display text-2xl text-navy">Informasi kontak</h2>
                                            <p className="mt-0.5 text-xs text-silver-500">
                                                Kami akan mengirimkan pembaruan pesanan ke detail ini.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                                        <FormField
                                            label="Nama lengkap"
                                            htmlFor="customer_name"
                                            required
                                            error={errorFor('customer_name')}
                                        >
                                            <Input
                                                id="customer_name"
                                                autoComplete="name"
                                                required
                                                value={form.customer_name}
                                                onChange={(event) => updateField('customer_name', event.target.value)}
                                                className={fieldClass(errorFor('customer_name'))}
                                            />
                                        </FormField>
                                        <FormField
                                            label="Email"
                                            htmlFor="customer_email"
                                            required
                                            error={errorFor('customer_email')}
                                        >
                                            <Input
                                                id="customer_email"
                                                type="email"
                                                autoComplete="email"
                                                required
                                                value={form.customer_email}
                                                onChange={(event) => updateField('customer_email', event.target.value)}
                                                className={fieldClass(errorFor('customer_email'))}
                                            />
                                        </FormField>
                                        <FormField
                                            label="Nomor telepon"
                                            htmlFor="customer_phone"
                                            required
                                            error={errorFor('customer_phone')}
                                            hint="Gunakan nomor aktif untuk koordinasi pengiriman."
                                            className="sm:col-span-2 sm:max-w-sm"
                                        >
                                            <Input
                                                id="customer_phone"
                                                type="tel"
                                                autoComplete="tel"
                                                required
                                                placeholder="08xxxxxxxxxx"
                                                value={form.customer_phone}
                                                onChange={(event) => updateField('customer_phone', event.target.value)}
                                                className={fieldClass(errorFor('customer_phone'))}
                                            />
                                        </FormField>
                                    </div>
                                </section>

                                <section className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                                    <div className="flex items-start gap-4 border-b border-silver-200 px-5 py-5 sm:px-6">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                                            02
                                        </span>
                                        <div>
                                            <h2 className="font-display text-2xl text-navy">Alamat pengiriman</h2>
                                            <p className="mt-0.5 text-xs text-silver-500">
                                                Pastikan alamat lengkap agar jam tiba dengan aman.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                                        <FormField
                                            label="Alamat lengkap"
                                            htmlFor="address"
                                            required
                                            error={errorFor('address')}
                                            className="sm:col-span-2"
                                            hint="Sertakan nama gedung, nomor unit, atau patokan bila perlu."
                                        >
                                            <Textarea
                                                id="address"
                                                autoComplete="street-address"
                                                required
                                                value={form.address}
                                                onChange={(event) => updateField('address', event.target.value)}
                                                className={fieldClass(errorFor('address'))}
                                                rows={3}
                                            />
                                        </FormField>
                                        <FormField label="Kota / kabupaten" htmlFor="city" required error={errorFor('city')}>
                                            <Input
                                                id="city"
                                                autoComplete="address-level2"
                                                required
                                                value={form.city}
                                                onChange={(event) => updateField('city', event.target.value)}
                                                className={fieldClass(errorFor('city'))}
                                            />
                                        </FormField>
                                        <FormField label="Provinsi" htmlFor="province" required error={errorFor('province')}>
                                            <Input
                                                id="province"
                                                autoComplete="address-level1"
                                                required
                                                value={form.province}
                                                onChange={(event) => updateField('province', event.target.value)}
                                                className={fieldClass(errorFor('province'))}
                                            />
                                        </FormField>
                                        <FormField label="Kode pos" htmlFor="postal_code" required error={errorFor('postal_code')}>
                                            <Input
                                                id="postal_code"
                                                inputMode="numeric"
                                                autoComplete="postal-code"
                                                required
                                                placeholder="12345"
                                                value={form.postal_code}
                                                onChange={(event) => updateField('postal_code', event.target.value)}
                                                className={fieldClass(errorFor('postal_code'), 'sm:max-w-[10rem]')}
                                            />
                                        </FormField>
                                    </div>
                                </section>

                                <section className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                                    <div className="flex items-start gap-4 border-b border-silver-200 px-5 py-5 sm:px-6">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                                            03
                                        </span>
                                        <div>
                                            <h2 className="font-display text-2xl text-navy">Metode pengiriman</h2>
                                            <p className="mt-0.5 text-xs text-silver-500">
                                                Gratis pengiriman reguler untuk pembelian minimal Rp5 juta.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
                                        {quote.shipping_options.map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => setShippingMethod(option.value)}
                                                className={clsx(
                                                    'relative rounded-xl border p-4 text-left transition',
                                                    shippingMethod === option.value
                                                        ? 'border-navy bg-silver-50 ring-1 ring-navy'
                                                        : 'border-silver-200 bg-white hover:border-silver-300',
                                                )}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <Truck
                                                        className={clsx(
                                                            'h-4 w-4',
                                                            shippingMethod === option.value
                                                                ? 'text-aqua-dark'
                                                                : 'text-silver-400',
                                                        )}
                                                    />
                                                    <span
                                                        className={clsx(
                                                            'grid h-4 w-4 place-items-center rounded-full border',
                                                            shippingMethod === option.value
                                                                ? 'border-navy bg-navy text-white'
                                                                : 'border-silver-300',
                                                        )}
                                                    >
                                                        {shippingMethod === option.value && (
                                                            <Check className="h-2.5 w-2.5" />
                                                        )}
                                                    </span>
                                                </div>
                                                <p className="mt-3 text-xs font-bold text-navy">{option.label}</p>
                                                <p className="mt-1 text-[10px] leading-relaxed text-silver-500">
                                                    {option.description}
                                                </p>
                                                <p className="mt-3 text-xs font-extrabold text-navy">
                                                    {option.is_free ? (
                                                        <span className="text-emerald-600">Gratis</span>
                                                    ) : (
                                                        formatIDR(option.cost)
                                                    )}
                                                </p>
                                                {option.is_free && option.original_cost > 0 && (
                                                    <p className="mt-0.5 text-[9px] text-silver-400 line-through">
                                                        {formatIDR(option.original_cost)}
                                                    </p>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </section>

                                <section className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                                    <div className="flex items-start gap-4 border-b border-silver-200 px-5 py-5 sm:px-6">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                                            04
                                        </span>
                                        <div>
                                            <h2 className="font-display text-2xl text-navy">Metode pembayaran</h2>
                                            <p className="mt-0.5 text-xs text-silver-500">
                                                Pembayaran non-COD diverifikasi manual oleh admin.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
                                        {quote.payment_methods.map((method) => {
                                            const Icon = paymentIcons[method.value] ?? CreditCard;
                                            return (
                                                <button
                                                    key={method.value}
                                                    type="button"
                                                    onClick={() => setPaymentMethod(method.value)}
                                                    className={clsx(
                                                        'rounded-xl border p-4 text-left transition',
                                                        paymentMethod === method.value
                                                            ? 'border-navy bg-silver-50 ring-1 ring-navy'
                                                            : 'border-silver-200 bg-white hover:border-silver-300',
                                                    )}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <Icon
                                                            className={clsx(
                                                                'h-4 w-4',
                                                                paymentMethod === method.value
                                                                    ? 'text-aqua-dark'
                                                                    : 'text-silver-400',
                                                            )}
                                                        />
                                                        <span
                                                            className={clsx(
                                                                'grid h-4 w-4 place-items-center rounded-full border',
                                                                paymentMethod === method.value
                                                                    ? 'border-navy bg-navy text-white'
                                                                    : 'border-silver-300',
                                                            )}
                                                        >
                                                            {paymentMethod === method.value && (
                                                                <Check className="h-2.5 w-2.5" />
                                                            )}
                                                        </span>
                                                    </div>
                                                    <p className="mt-3 text-xs font-bold text-navy">{method.label}</p>
                                                    <p className="mt-1 text-[10px] leading-relaxed text-silver-500">
                                                        {method.description}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className="border-t border-silver-200 bg-silver-50/60 px-5 py-3.5 text-[10px] leading-relaxed text-silver-500 sm:px-6">
                                        {paymentMethod === 'cod'
                                            ? 'Pesanan COD akan langsung diproses. Siapkan pembayaran saat kurir tiba.'
                                            : 'Instruksi pembayaran akan tersedia di halaman detail pesanan setelah pesanan dibuat.'}
                                    </div>
                                </section>

                                <section className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                                    <div className="px-5 py-5 sm:px-6">
                                        <FormField
                                            label="Catatan pesanan (opsional)"
                                            htmlFor="notes"
                                            error={errorFor('notes')}
                                            hint="Tambahkan permintaan khusus atau informasi untuk kurir."
                                        >
                                            <Textarea
                                                id="notes"
                                                rows={3}
                                                maxLength={500}
                                                placeholder="Contoh: hubungi sebelum mengantar."
                                                value={form.notes}
                                                onChange={(event) => updateField('notes', event.target.value)}
                                                className={fieldClass(errorFor('notes'))}
                                            />
                                        </FormField>
                                    </div>
                                </section>
                            </div>

                            <aside className="overflow-hidden rounded-2xl border border-silver-200 bg-white lg:sticky lg:top-24">
                                <div className="flex items-center justify-between border-b border-silver-200 p-5">
                                    <h2 className="font-display text-2xl text-navy">Pesanan Anda</h2>
                                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                        {quote.count} item
                                    </span>
                                </div>

                                <div className="max-h-72 space-y-4 overflow-y-auto p-5 scrollbar-thin">
                                    {quote.items.map((item) => (
                                        <div key={item.product_id} className="flex gap-3">
                                            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-silver-100">
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                                <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-navy text-[8px] font-bold text-white">
                                                    {item.quantity}
                                                </span>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                                    {item.brand}
                                                </p>
                                                <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-navy">
                                                    {item.name}
                                                </p>
                                                <p className="mt-1 text-[11px] font-bold text-navy">
                                                    {formatIDR(item.line_total)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-silver-200 p-5">
                                    <dl className="space-y-2.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <dt className="text-silver-500">Subtotal</dt>
                                            <dd className="font-semibold text-navy">{formatIDR(quote.subtotal)}</dd>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <dt className="text-silver-500">Pengiriman</dt>
                                            <dd
                                                className={clsx(
                                                    'font-semibold',
                                                    quote.shipping_cost === 0 ? 'text-emerald-600' : 'text-navy',
                                                )}
                                            >
                                                {quote.shipping_cost === 0 ? 'Gratis' : formatIDR(quote.shipping_cost)}
                                            </dd>
                                        </div>
                                        <div className="flex items-end justify-between border-t border-silver-200 pt-3">
                                            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-navy">
                                                Total
                                            </dt>
                                            <dd className="text-xl font-extrabold text-navy">{formatIDR(quote.total)}</dd>
                                        </div>
                                    </dl>

                                    {quote.issues.length > 0 && (
                                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                                            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-amber-800">
                                                <AlertTriangle className="h-3.5 w-3.5" />
                                                Perlu penyesuaian
                                            </p>
                                            <ul className="mt-2 space-y-1 text-[10px] leading-relaxed text-amber-700">
                                                {quote.issues.map((issue, index) => (
                                                    <li key={`${issue.product_id}-${index}`}>{issue.message}</li>
                                                ))}
                                            </ul>
                                            <Link
                                                to="/keranjang"
                                                className="mt-2 inline-block text-[9px] font-bold uppercase tracking-[0.08em] text-amber-900 underline underline-offset-2"
                                            >
                                                Perbarui keranjang
                                            </Link>
                                        </div>
                                    )}

                                    {quoteLoading && (
                                        <p className="mt-3 text-center text-[9px] font-semibold uppercase tracking-[0.12em] text-silver-400">
                                            Memperbarui total…
                                        </p>
                                    )}

                                    <Button
                                        type="submit"
                                        size="lg"
                                        className="mt-4 w-full"
                                        loading={submitting}
                                        disabled={quote.issues.length > 0 || quoteLoading}
                                    >
                                        Buat pesanan
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>

                                    <p className="mt-3 text-center text-[9px] leading-relaxed text-silver-500">
                                        Dengan membuat pesanan, Anda menyetujui kebijakan Silver Shop.
                                    </p>

                                    <div className="mt-4 flex items-center justify-center gap-2 border-t border-silver-200 pt-4 text-[9px] font-semibold uppercase tracking-[0.08em] text-silver-400">
                                        <LockKeyhole className="h-3 w-3" />
                                        Data Anda aman
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 border-t border-silver-200 bg-silver-50/60 p-4">
                                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-aqua-dark" />
                                    <p className="text-[10px] leading-relaxed text-silver-500">
                                        Stok dan harga final diperiksa kembali saat pesanan dibuat.
                                    </p>
                                </div>
                            </aside>
                        </div>
                    </form>
                )}
            </section>
        </div>
    );
}
