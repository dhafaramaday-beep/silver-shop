import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronRight,
    CreditCard,
    Headphones,
    RefreshCw,
    Share2,
    ShieldCheck,
    ShoppingBag,
    Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { ProductDetailData } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useCart } from '@/context/CartContext';
import { formatIDR } from '@/lib/format';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProductCard } from '@/components/shop/ProductCard';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/Loading';
import { ErrorState } from '@/components/ui/ErrorState';
import { clsx } from 'clsx';

type InfoTab = 'deskripsi' | 'spesifikasi' | 'layanan';

const tabs: { value: InfoTab; label: string }[] = [
    { value: 'deskripsi', label: 'Deskripsi' },
    { value: 'spesifikasi', label: 'Spesifikasi' },
    { value: 'layanan', label: 'Pengiriman & layanan' },
];

export function ProductPage() {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const { addItem } = useCart();
    const [data, setData] = useState<ProductDetailData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeImage, setActiveImage] = useState(0);
    const [activeTab, setActiveTab] = useState<InfoTab>('deskripsi');

    usePageTitle(data?.product.name);

    useEffect(() => {
        if (!slug) return;

        let mounted = true;
        setLoading(true);
        setError(null);
        setQuantity(1);
        setActiveImage(0);
        setActiveTab('deskripsi');

        api.get<ProductDetailData>(`/products/${slug}`)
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
    }, [slug, reloadKey]);

    if (loading && !data) {
        return (
            <div className="container-page py-20">
                <PageLoader label="Menyiapkan detail koleksi…" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="container-page py-20">
                <ErrorState
                    message={error ?? 'Produk tidak ditemukan atau sudah tidak tersedia.'}
                    onRetry={() => setReloadKey((key) => key + 1)}
                />
                <div className="mt-6 text-center">
                    <Link to="/shop" className={buttonStyles({ variant: 'outline' })}>
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke koleksi
                    </Link>
                </div>
            </div>
        );
    }

    const { product, related } = data;
    const images = [product.image_url, ...product.gallery].filter(
        (image, index, array) => image && array.indexOf(image) === index,
    );
    const mainImage = images[activeImage] ?? product.image_url;
    const paragraphs = product.description.split(/\n\n+/).filter(Boolean);
    const isLowStock = product.stock > 0 && product.stock <= 5;
    const isOutOfStock = !product.in_stock;

    const handleAddToCart = () => {
        if (isOutOfStock) return;
        addItem(product, quantity);
        toast.success('Ditambahkan ke keranjang', { description: `${product.name} × ${quantity}` });
    };

    const handleBuyNow = () => {
        if (isOutOfStock) return;
        addItem(product, quantity);
        navigate('/checkout');
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            toast.success('Tautan produk disalin');
        } catch {
            toast.error('Tidak dapat menyalin tautan');
        }
    };

    return (
        <div>
            <div className="border-b border-silver-200 bg-shell">
                <div className="container-page py-5">
                    <Breadcrumbs
                        items={[
                            { label: 'Koleksi', href: '/shop' },
                            ...(product.category
                                ? [
                                      {
                                          label: product.category.name,
                                          href: `/shop?category=${product.category.slug}`,
                                      },
                                  ]
                                : []),
                            { label: product.name },
                        ]}
                    />
                </div>
            </div>

            <section className="container-page py-8 md:py-12">
                <div className="grid gap-9 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
                    <div className="min-w-0 self-start lg:sticky lg:top-24">
                        <div className="group relative overflow-hidden rounded-[1.5rem] border border-silver-200 bg-white">
                            <div className="aspect-[4/5] overflow-hidden sm:aspect-square lg:aspect-[4/5]">
                                <img
                                    src={mainImage}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                                />
                            </div>
                            <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
                                <div className="flex flex-col items-start gap-2">
                                    {product.discount_percentage > 0 && (
                                        <Badge tone="navy" className="bg-navy/90 backdrop-blur">
                                            Hemat {product.discount_percentage}%
                                        </Badge>
                                    )}
                                    {isLowStock && (
                                        <Badge tone="warning" className="bg-amber-50/95">
                                            Stok terbatas
                                        </Badge>
                                    )}
                                    {isOutOfStock && <Badge tone="danger" className="bg-rose-50/95">Stok habis</Badge>}
                                </div>
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    aria-label="Salin tautan produk"
                                    className="grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-white/85 text-navy shadow-sm backdrop-blur transition hover:bg-white"
                                >
                                    <Share2 className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/20 bg-navy/55 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
                                <span className="h-1.5 w-1.5 rounded-full bg-aqua" />
                                Silver Shop selection
                            </div>
                        </div>

                        {images.length > 1 && (
                            <div className="mt-3 flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                                {images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        type="button"
                                        onClick={() => setActiveImage(index)}
                                        aria-label={`Lihat gambar ${index + 1}`}
                                        aria-pressed={activeImage === index}
                                        className={clsx(
                                            'h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition sm:h-24 sm:w-24',
                                            activeImage === index
                                                ? 'border-navy'
                                                : 'border-transparent opacity-60 hover:opacity-100',
                                        )}
                                    >
                                        <img
                                            src={image}
                                            alt={`${product.name} tampilan ${index + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="mt-4 grid grid-cols-3 gap-2">
                            {[
                                { icon: ShieldCheck, label: 'Autentik' },
                                { icon: Truck, label: 'Dikirim aman' },
                                { icon: RefreshCw, label: 'Layanan purna jual' },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-center gap-2 rounded-xl border border-silver-200 bg-white px-3 py-2.5 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-600"
                                >
                                    <item.icon className="h-3.5 w-3.5 shrink-0 text-aqua-dark" />
                                    {item.label}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                to="/shop"
                                className="text-[10px] font-bold uppercase tracking-[0.16em] text-aqua-dark transition hover:text-navy"
                            >
                                {product.brand}
                            </Link>
                            <span className="h-3 w-px bg-silver-300" />
                            <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-silver-500">
                                {product.category?.name ?? 'Koleksi'}
                            </span>
                            <span className="ml-auto text-[9px] font-semibold uppercase tracking-[0.12em] text-silver-400">
                                {product.sku}
                            </span>
                        </div>

                        <h1 className="mt-4 font-display text-[2.8rem] leading-[0.98] font-medium tracking-[-0.025em] text-navy sm:text-5xl lg:text-[3.6rem]">
                            {product.name}
                        </h1>

                        {product.tagline && (
                            <p className="mt-4 max-w-lg text-sm leading-7 text-silver-600">{product.tagline}</p>
                        )}

                        <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2 border-y border-silver-200 py-5">
                            <p className="text-3xl font-extrabold tracking-tight text-navy">{formatIDR(product.price)}</p>
                            {product.compare_at_price && (
                                <>
                                    <p className="pb-1 text-sm text-silver-400 line-through">
                                        {formatIDR(product.compare_at_price)}
                                    </p>
                                    <span className="mb-1.5 rounded-full bg-rose-50 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.06em] text-rose-600">
                                        Hemat {formatIDR(product.compare_at_price - product.price)}
                                    </span>
                                </>
                            )}
                        </div>

                        <div className="mt-5 flex items-center gap-2.5">
                            <span
                                className={clsx(
                                    'h-2 w-2 rounded-full',
                                    isOutOfStock ? 'bg-rose-400' : isLowStock ? 'bg-amber-500' : 'bg-emerald-500',
                                )}
                            />
                            <p className="text-xs font-semibold text-navy">
                                {isOutOfStock
                                    ? 'Stok sedang habis'
                                    : isLowStock
                                      ? `Tersisa ${product.stock} unit`
                                      : 'Tersedia dan siap dikirim'}
                            </p>
                            {product.sold_count > 0 && (
                                <span className="text-xs text-silver-500">· {product.sold_count} terjual</span>
                            )}
                        </div>

                        <div className="mt-7 rounded-2xl border border-silver-200 bg-white p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                    Jumlah
                                </span>
                                <QuantityStepper
                                    value={quantity}
                                    onChange={setQuantity}
                                    max={Math.max(1, product.stock)}
                                />
                            </div>

                            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    className="w-full"
                                    disabled={isOutOfStock}
                                    onClick={handleAddToCart}
                                >
                                    <ShoppingBag className="h-4 w-4" />
                                    Tambah ke keranjang
                                </Button>
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="w-full"
                                    disabled={isOutOfStock}
                                    onClick={handleBuyNow}
                                >
                                    Beli sekarang
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-silver-200 pt-4 text-[10px] font-semibold text-silver-500">
                                <span className="flex items-center gap-2">
                                    <Truck className="h-3.5 w-3.5 text-aqua-dark" />
                                    Gratis reguler untuk pembelian ≥ Rp5 juta
                                </span>
                                <span className="flex items-center gap-2">
                                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                                    Pembayaran aman
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            {[
                                {
                                    icon: ShieldCheck,
                                    title: 'Keaslian terjamin',
                                    text: 'Produk dikurasi dan diperiksa sebelum dikirim.',
                                },
                                {
                                    icon: CreditCard,
                                    title: 'Pilihan pembayaran fleksibel',
                                    text: 'Transfer bank, QRIS, atau bayar saat tiba.',
                                },
                                {
                                    icon: Headphones,
                                    title: 'Bantuan sebelum & sesudah',
                                    text: 'Tim kami siap membantu proses hingga jam tiba di Anda.',
                                },
                            ].map((item) => (
                                <div key={item.title} className="flex items-start gap-3.5">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-silver-200 bg-white text-aqua-dark">
                                        <item.icon className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-navy">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 text-[11px] leading-relaxed text-silver-500">
                                            {item.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-y border-silver-200 bg-white">
                <div className="container-page py-12 md:py-16">
                    <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
                        <div>
                            <div className="flex gap-1 overflow-x-auto border-b border-silver-200 scrollbar-none">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.value}
                                        type="button"
                                        onClick={() => setActiveTab(tab.value)}
                                        className={clsx(
                                            'relative shrink-0 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] transition sm:px-5',
                                            activeTab === tab.value
                                                ? 'text-navy'
                                                : 'text-silver-500 hover:text-navy',
                                        )}
                                    >
                                        {tab.label}
                                        {activeTab === tab.value && (
                                            <span className="absolute inset-x-4 bottom-0 h-0.5 bg-aqua-dark" />
                                        )}
                                    </button>
                                ))}
                            </div>

                            <div className="pt-7">
                                {activeTab === 'deskripsi' && (
                                    <div className="max-w-2xl animate-fade-in">
                                        <span className="eyebrow text-aqua-dark">Tentang koleksi</span>
                                        <h2 className="mt-3 font-display text-3xl leading-tight text-navy sm:text-4xl">
                                            Detail yang berbicara <span className="italic">lebih dari sekadar waktu.</span>
                                        </h2>
                                        <div className="mt-5 space-y-4 text-sm leading-7 text-silver-600">
                                            {paragraphs.length > 0 ? (
                                                paragraphs.map((paragraph, index) => (
                                                    <p key={index}>{paragraph}</p>
                                                ))
                                            ) : (
                                                <p>{product.description}</p>
                                            )}
                                        </div>
                                        {product.tagline && (
                                            <blockquote className="mt-7 border-l-2 border-aqua pl-5 font-display text-2xl italic leading-snug text-navy">
                                                “{product.tagline}”
                                            </blockquote>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'spesifikasi' && (
                                    <div className="animate-fade-in">
                                        <span className="eyebrow text-aqua-dark">Spesifikasi</span>
                                        <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">
                                            Detail teknis
                                        </h2>
                                        <div className="mt-6 overflow-hidden rounded-2xl border border-silver-200">
                                            {Object.entries(product.specs).length > 0 ? (
                                                <dl className="divide-y divide-silver-200">
                                                    {Object.entries(product.specs).map(([label, value], index) => (
                                                        <div
                                                            key={label}
                                                            className={clsx(
                                                                'grid grid-cols-[0.8fr_1.2fr] gap-4 px-4 py-3.5 sm:grid-cols-[0.5fr_1.5fr] sm:px-5',
                                                                index % 2 === 0 && 'bg-silver-50/50',
                                                            )}
                                                        >
                                                            <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-silver-500">
                                                                {label}
                                                            </dt>
                                                            <dd className="text-xs font-semibold text-navy">{value}</dd>
                                                        </div>
                                                    ))}
                                                </dl>
                                            ) : (
                                                <p className="px-5 py-8 text-sm text-silver-500">
                                                    Detail teknis belum tersedia. Hubungi kami untuk informasi lengkap.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'layanan' && (
                                    <div className="animate-fade-in">
                                        <span className="eyebrow text-aqua-dark">Layanan</span>
                                        <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">
                                            Sampai aman di tangan Anda
                                        </h2>
                                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                            {[
                                                {
                                                    title: 'Pengemasan berlapis',
                                                    text: 'Setiap jam dikemas dengan proteksi untuk perjalanan yang aman.',
                                                    icon: ShieldCheck,
                                                },
                                                {
                                                    title: 'Pengiriman fleksibel',
                                                    text: 'Pilih reguler, express, atau same day saat checkout.',
                                                    icon: Truck,
                                                },
                                                {
                                                    title: 'Garansi 12 bulan',
                                                    text: 'Dukungan purna jual Silver Shop untuk ketenangan Anda.',
                                                    icon: RefreshCw,
                                                },
                                                {
                                                    title: 'Pembayaran manual terverifikasi',
                                                    text: 'Admin memverifikasi transfer atau QRIS sebelum pesanan diproses.',
                                                    icon: CreditCard,
                                                },
                                            ].map((item) => (
                                                <div
                                                    key={item.title}
                                                    className="rounded-2xl border border-silver-200 bg-silver-50/50 p-5"
                                                >
                                                    <item.icon className="h-5 w-5 text-aqua-dark" />
                                                    <p className="mt-3 text-xs font-bold text-navy">{item.title}</p>
                                                    <p className="mt-1.5 text-[11px] leading-relaxed text-silver-600">
                                                        {item.text}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                        <Link
                                            to="/faq"
                                            className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-navy underline decoration-aqua underline-offset-4"
                                        >
                                            Lihat kebijakan lengkap
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        <aside className="self-start rounded-2xl border border-silver-200 bg-shell p-5 lg:sticky lg:top-24">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-aqua-dark">
                                Ringkasan produk
                            </p>
                            <dl className="mt-4 space-y-3">
                                {[
                                    { label: 'Brand', value: product.brand },
                                    { label: 'Kategori', value: product.category?.name ?? '—' },
                                    { label: 'SKU', value: product.sku },
                                    { label: 'Stok', value: product.in_stock ? `${product.stock} unit` : 'Habis' },
                                    { label: 'Garansi', value: '12 bulan' },
                                ].map((row) => (
                                    <div key={row.label} className="flex items-center justify-between gap-4 border-b border-silver-200 pb-3 last:border-0 last:pb-0">
                                        <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-silver-500">
                                            {row.label}
                                        </dt>
                                        <dd className="text-right text-xs font-bold text-navy">{row.value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className="mt-5 rounded-xl border border-aqua/25 bg-aqua-soft/60 p-4">
                                <p className="text-[11px] font-bold text-navy">Ada pertanyaan?</p>
                                <p className="mt-1 text-[11px] leading-relaxed text-silver-600">
                                    Tim Silver Shop dapat membantu memilih ukuran dan model.
                                </p>
                                <Link
                                    to="/faq"
                                    className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-navy"
                                >
                                    Baca panduan
                                    <ChevronRight className="h-3 w-3" />
                                </Link>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            {related.length > 0 && (
                <section className="container-page py-16 md:py-20">
                    <div className="flex items-end justify-between gap-5">
                        <div>
                            <span className="eyebrow text-aqua-dark">Masih satu karakter</span>
                            <h2 className="mt-3 font-display text-4xl text-navy md:text-5xl">
                                Anda mungkin juga <span className="italic">menyukai.</span>
                            </h2>
                        </div>
                        <Link
                            to={product.category ? `/shop?category=${product.category.slug}` : '/shop'}
                            className="hidden shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-navy sm:inline-flex"
                        >
                            Lihat kategori
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                        {related.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
