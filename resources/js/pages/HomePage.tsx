import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    ChevronRight,
    Clock3,
    Droplets,
    Headphones,
    ShieldCheck,
    Sparkles,
    Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { HomeData, Promotion } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SplashWater } from '@/components/ui/SplashWater';
import { ProductCard } from '@/components/shop/ProductCard';
import { Badge } from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Loading';
import { ErrorState } from '@/components/ui/ErrorState';
import { buttonStyles } from '@/components/ui/Button';

const trustItems = [
    {
        icon: ShieldCheck,
        title: 'Autentik & terkurasi',
        description: 'Diperiksa sebelum dikirim',
    },
    {
        icon: BadgeCheck,
        title: 'Garansi 12 bulan',
        description: 'Layanan purna jual Silver Shop',
    },
    {
        icon: Truck,
        title: 'Pengiriman aman',
        description: 'Reguler, express, same day',
    },
    {
        icon: Headphones,
        title: 'Bantuan personal',
        description: 'Senin–Sabtu, 09.00–18.00 WIB',
    },
];

function PromoLarge({ promotion }: { promotion: Promotion }) {
    return (
        <Link
            to={promotion.cta_url || '/shop'}
            className="group relative flex min-h-[420px] overflow-hidden rounded-[1.6rem] border border-white/10 md:min-h-[500px]"
        >
            <img
                src={promotion.image_url}
                alt={promotion.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent" />
            <div className="relative mt-auto flex w-full flex-col items-start p-6 sm:p-8">
                <Badge tone="outline">{promotion.badge ?? 'Pilihan Silver Shop'}</Badge>
                <h3 className="mt-4 max-w-lg font-display text-4xl leading-none text-white sm:text-5xl">
                    {promotion.title}
                </h3>
                {promotion.subtitle && <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">{promotion.subtitle}</p>}
                <div className="mt-6 flex w-full items-center justify-between gap-4 border-t border-white/15 pt-5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-aqua">
                        {promotion.discount_label}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                        {promotion.cta_label}
                        <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}

function PromoSmall({ promotion }: { promotion: Promotion }) {
    return (
        <Link
            to={promotion.cta_url || '/shop'}
            className="group relative flex min-h-[210px] overflow-hidden rounded-[1.35rem] border border-white/10"
        >
            <img
                src={promotion.image_url}
                alt={promotion.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-950/45 to-navy-950/10" />
            <div className="relative flex w-full flex-col justify-between p-5">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/50">
                        {promotion.badge}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-white/60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-aqua" />
                </div>
                <div>
                    <h4 className="font-display text-2xl leading-tight text-white">{promotion.title}</h4>
                    <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-aqua">
                        {promotion.discount_label}
                    </p>
                </div>
            </div>
        </Link>
    );
}

export function HomePage() {
    usePageTitle();
    const [data, setData] = useState<HomeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<HomeData>('/home')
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

    if (loading) {
        return (
            <div className="container-page py-10">
                <PageLoader label="Menyiapkan koleksi…" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="container-page py-20">
                <ErrorState message={error ?? undefined} onRetry={() => setReloadKey((key) => key + 1)} />
            </div>
        );
    }

    const hero = data.hero;
    const heroImage = hero?.image_url || '/images/hero-watch.jpg';
    const featured = data.featured_products.slice(0, 4);
    const newArrivals = data.new_products.slice(0, 4);
    const promotionLead = data.promotions[0];
    const promotionRest = data.promotions.slice(1, 3);
    const brands = [...new Set(data.featured_products.map((product) => product.brand))].slice(0, 4);
    const categoryHighlights = data.categories.slice(0, 6);

    return (
        <div className="overflow-hidden">
            <section className="container-page pt-4 md:pt-6">
                <div className="relative overflow-hidden rounded-[1.75rem] bg-navy text-white shadow-luxe sm:rounded-[2.25rem]">
                    <SplashWater className="inset-0" />
                    <div className="absolute inset-0 bg-grain opacity-[0.07]" />

                    <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
                        <div className="relative z-10 flex flex-col justify-center px-6 py-12 sm:px-10 md:py-16 lg:px-14 lg:py-20 xl:px-[4.5rem]">
                            <div className="animate-fade-up">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="eyebrow text-aqua">{hero?.title ?? 'Kurasi Silver Shop'}</span>
                                    {hero?.badge && <Badge tone="outline">{hero.badge}</Badge>}
                                </div>

                                <h1 className="mt-7 max-w-xl font-display text-[3.65rem] leading-[0.9] font-medium tracking-[-0.035em] text-balance sm:text-7xl lg:text-[5.35rem] xl:text-[6rem]">
                                    Waktu, dengan{' '}
                                    <span className="italic text-aqua-light">karakter.</span>
                                </h1>

                                <p className="mt-7 max-w-md text-sm leading-7 text-white/60 sm:text-[15px]">
                                    {hero?.subtitle ??
                                        'Temukan jam tangan pilihan untuk setiap momen — dikurasi dengan teliti, dikirim dengan aman.'}
                                </p>

                                <div className="mt-9 flex flex-wrap items-center gap-3">
                                    <Link to={hero?.cta_url || '/shop'} className={buttonStyles({ variant: 'light', size: 'lg' })}>
                                        {hero?.cta_label || 'Jelajahi koleksi'}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        to="/faq"
                                        className={buttonStyles({
                                            variant: 'ghost',
                                            size: 'lg',
                                            className: 'border-white/15 text-white hover:bg-white/10',
                                        })}
                                    >
                                        Kenali Silver Shop
                                    </Link>
                                </div>

                                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/35">
                                        100% Autentik
                                    </span>
                                    <span className="h-1 w-1 rounded-full bg-aqua/70" />
                                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/35">
                                        Garansi 12 bulan
                                    </span>
                                    <span className="h-1 w-1 rounded-full bg-aqua/70" />
                                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/35">
                                        Pengiriman aman
                                    </span>
                                </div>

                                {brands.length > 0 && (
                                    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-white/25">
                                        {brands.map((brand, index) => (
                                            <span key={brand} className="flex items-center gap-4">
                                                {brand}
                                                {index < brands.length - 1 && (
                                                    <span className="h-3 w-px bg-white/15" aria-hidden="true" />
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="relative min-h-[430px] overflow-hidden sm:min-h-[540px] lg:min-h-[690px]">
                            <img
                                src={heroImage}
                                alt="Jam tangan premium Silver Shop"
                                className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
                                fetchPriority="high"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/10 to-transparent lg:via-transparent" />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-navy/10" />

                            <div className="absolute right-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-navy/25 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/80 backdrop-blur-md">
                                <span className="h-1.5 w-1.5 rounded-full bg-aqua" />
                                Koleksi 2026
                            </div>

                            <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
                                <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-navy-950/45 p-4 backdrop-blur-md sm:p-5">
                                    <div className="flex items-center gap-3.5">
                                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-aqua/30 bg-aqua/10 text-aqua">
                                            <Droplets className="h-4.5 w-4.5" />
                                        </span>
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
                                                Silver standard
                                            </p>
                                            <p className="mt-1 text-xs font-semibold text-white">
                                                {hero?.discount_label ?? 'Kurasi pilihan untuk Anda'}
                                            </p>
                                        </div>
                                    </div>
                                    <Link
                                        to={hero?.cta_url || '/shop'}
                                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-navy transition hover:bg-aqua"
                                        aria-label="Lihat promo"
                                    >
                                        <ArrowUpRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="container-page relative z-20 -mt-1 pt-6 md:pt-8">
                <div className="grid grid-cols-2 divide-x divide-y divide-silver-200 overflow-hidden rounded-2xl border border-silver-200 bg-white shadow-[0_18px_50px_-40px_rgba(7,26,43,0.5)] md:grid-cols-4 md:divide-y-0">
                    {trustItems.map((item) => (
                        <div key={item.title} className="flex items-start gap-3.5 p-4 sm:p-5 lg:p-6">
                            <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-aqua-dark" strokeWidth={1.6} />
                            <div>
                                <p className="text-[11px] font-extrabold text-navy">{item.title}</p>
                                <p className="mt-1 text-[10px] leading-relaxed text-silver-500">{item.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="container-page py-20 md:py-28">
                <SectionHeading
                    eyebrow="Kurasi terbaru"
                    title={
                        <>
                            Pilihan yang layak untuk <span className="italic">waktu Anda.</span>
                        </>
                    }
                    description="Jam tangan dengan karakter kuat, dikurasi dari koleksi klasik hingga komplikasi modern."
                    action={
                        <Link
                            to="/shop"
                            className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-navy"
                        >
                            Lihat semua koleksi
                            <span className="grid h-9 w-9 place-items-center rounded-full border border-silver-300 transition group-hover:border-navy group-hover:bg-navy group-hover:text-white">
                                <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                        </Link>
                    }
                />

                <div className="mt-7 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <Link
                        to="/shop"
                        className="shrink-0 rounded-full bg-navy px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white"
                    >
                        Semua
                    </Link>
                    {data.categories.map((category) => (
                        <Link
                            key={category.id}
                            to={`/shop?category=${category.slug}`}
                            className="shrink-0 rounded-full border border-silver-300 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-silver-600 transition hover:border-navy hover:text-navy"
                        >
                            {category.name}
                        </Link>
                    ))}
                </div>

                <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                    {featured.map((product, index) => (
                        <ProductCard key={product.id} product={product} priority={index < 2} />
                    ))}
                </div>
            </section>

            {promotionLead && (
                <section className="relative overflow-hidden bg-navy py-20 text-white md:py-28">
                    <SplashWater className="inset-0 opacity-50" intensity="soft" />
                    <div className="absolute inset-0 bg-grain opacity-[0.07]" />
                    <div className="container-page relative">
                        <SectionHeading
                            light
                            eyebrow="Promosi pilihan"
                            title={
                                <>
                                    Momen tepat untuk <span className="italic text-aqua-light">memilih.</span>
                                </>
                            }
                            description="Penawaran terbatas untuk koleksi terpilih. Temukan karakter yang paling sesuai dengan ritme Anda."
                            action={
                                <Link
                                    to="/shop"
                                    className={buttonStyles({
                                        variant: 'ghost',
                                        className: 'border-white/20 text-white hover:bg-white/10',
                                    })}
                                >
                                    Lihat semua promo
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                            }
                        />

                        <div className="mt-12 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
                            <PromoLarge promotion={promotionLead} />
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                                {promotionRest.map((promotion) => (
                                    <PromoSmall key={promotion.id} promotion={promotion} />
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            <section id="silver-standard" className="container-page py-20 md:py-28">
                <div className="grid overflow-hidden rounded-[1.75rem] border border-silver-200 bg-white lg:grid-cols-2">
                    <div className="relative min-h-[380px] overflow-hidden lg:min-h-[560px]">
                        <img
                            src="/images/products/watch-06.jpg"
                            alt="Detail jam tangan dengan tetesan air"
                            className="absolute inset-0 h-full w-full object-cover"
                            loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy/50 via-transparent to-transparent" />
                        <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-navy/30 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur">
                            <Sparkles className="h-3 w-3 text-aqua" />
                            The Silver Standard
                        </div>
                        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-navy/40 px-4 py-3 text-white backdrop-blur-md sm:left-7 sm:right-7">
                            <div className="flex items-center gap-3">
                                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">
                                    <ShieldCheck className="h-4 w-4 text-aqua" />
                                </span>
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em]">
                                    Diperiksa sebelum dikirim
                                </p>
                            </div>
                            <span className="hidden text-[9px] uppercase tracking-[0.15em] text-white/40 sm:block">
                                01 / 03
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-center px-6 py-12 sm:px-10 md:px-14 lg:py-16">
                        <span className="eyebrow text-aqua-dark">Presisi yang mengalir</span>
                        <h2 className="mt-5 font-display text-4xl leading-[1.02] text-navy sm:text-5xl">
                            Bukan sekadar jam.
                            <br />
                            <span className="italic">Sebuah standar.</span>
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-silver-600">
                            Setiap detail diperhatikan: dari kondisi mesin, keaslian komponen, hingga
                            kemasan yang melindungi. Kami percaya pengalaman memiliki jam tangan terbaik
                            dimulai jauh sebelum paket tiba.
                        </p>

                        <div className="mt-8 space-y-5">
                            {[
                                {
                                    number: '01',
                                    title: 'Kurasi yang tenang',
                                    text: 'Koleksi dipilih untuk kualitas dan karakter, bukan sekadar tren.',
                                },
                                {
                                    number: '02',
                                    title: 'Layanan yang personal',
                                    text: 'Tim kami membantu Anda menemukan jam yang terasa tepat.',
                                },
                                {
                                    number: '03',
                                    title: 'Perjalanan yang aman',
                                    text: 'Dikemas dengan proteksi dan dapat dipantau dari akun Anda.',
                                },
                            ].map((item) => (
                                <div key={item.number} className="flex gap-4 border-t border-silver-200 pt-4">
                                    <span className="font-display text-lg italic text-aqua-dark">{item.number}</span>
                                    <div>
                                        <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-navy">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-xs leading-relaxed text-silver-500">{item.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8">
                            <Link to="/faq" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                                Pelajari cara kami bekerja
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-y border-silver-200 bg-silver-50/70 py-20 md:py-24">
                <div className="container-page">
                    <SectionHeading
                        eyebrow="Baru tiba"
                        title={
                            <>
                                Baru di <span className="italic">Silver Shop.</span>
                            </>
                        }
                        description="Tambahan terbaru untuk koleksi — dengan karakter yang siap menemani hari Anda."
                        action={
                            <Link to="/shop?sort=newest" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                                Lihat yang terbaru
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        }
                    />
                    <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                        {newArrivals.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>

            <section className="container-page py-20 md:py-28">
                <SectionHeading
                    eyebrow="Temukan karakter Anda"
                    title={
                        <>
                            Untuk setiap <span className="italic">ritme.</span>
                        </>
                    }
                    description="Dari dial klasik yang tenang hingga sport yang tangguh, mulai dari koleksi yang paling sesuai dengan Anda."
                    action={
                        <Link
                            to="/shop"
                            className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-navy"
                        >
                            Jelajahi semua
                            <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                        </Link>
                    }
                />

                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categoryHighlights.map((category, index) => (
                        <Link
                            key={category.id}
                            to={`/shop?category=${category.slug}`}
                            className="group relative flex min-h-[230px] overflow-hidden rounded-[1.35rem] border border-silver-200 sm:min-h-[280px]"
                        >
                            <img
                                src={category.image_url ?? '/images/hero-watch.jpg'}
                                alt={category.name}
                                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
                            <div className="relative mt-auto w-full p-5">
                                <div className="flex items-end justify-between gap-3">
                                    <div>
                                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-aqua">
                                            {String(index + 1).padStart(2, '0')} · {category.products_count ?? 0} produk
                                        </p>
                                        <h3 className="mt-1.5 font-display text-3xl text-white">{category.name}</h3>
                                    </div>
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 text-white transition group-hover:border-aqua group-hover:bg-aqua group-hover:text-navy">
                                        <ArrowUpRight className="h-4 w-4" />
                                    </span>
                                </div>
                                {category.description && (
                                    <p className="mt-2 line-clamp-2 max-w-sm text-[11px] leading-relaxed text-white/55">
                                        {category.description}
                                    </p>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="container-page pb-20 md:pb-28">
                <div className="relative overflow-hidden rounded-[1.75rem] border border-silver-200 bg-white">
                    <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
                        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 md:py-16 lg:px-14">
                            <span className="eyebrow text-aqua-dark">Layanan pelanggan</span>
                            <h2 className="mt-5 max-w-lg font-display text-4xl leading-[1.03] text-navy sm:text-5xl">
                                Butuh bantuan memilih <span className="italic">jam yang tepat?</span>
                            </h2>
                            <p className="mt-5 max-w-md text-sm leading-7 text-silver-600">
                                Ceritakan kebutuhan Anda — dari hadiah istimewa sampai jam untuk menemani
                                aktivitas harian. Tim Silver Shop siap membantu dengan rekomendasi yang personal.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <a
                                    href="mailto:halo@silvershop.id"
                                    className={buttonStyles({ variant: 'primary', size: 'lg' })}
                                >
                                    Hubungi kami
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                                <Link to="/faq" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                                    Baca FAQ
                                </Link>
                            </div>
                            <div className="mt-8 flex flex-wrap items-center gap-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-silver-500">
                                <span className="flex items-center gap-2">
                                    <Clock3 className="h-3.5 w-3.5 text-aqua-dark" /> Senin–Sabtu
                                </span>
                                <span className="flex items-center gap-2">
                                    <Headphones className="h-3.5 w-3.5 text-aqua-dark" /> Respon personal
                                </span>
                                <span className="flex items-center gap-2">
                                    <ShieldCheck className="h-3.5 w-3.5 text-aqua-dark" /> Layanan terpercaya
                                </span>
                            </div>
                        </div>
                        <div className="relative min-h-[300px] overflow-hidden lg:min-h-[460px]">
                            <img
                                src="/images/products/watch-07.jpg"
                                alt="Jam tangan Silver Shop"
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-navy/5 to-transparent lg:bg-gradient-to-r lg:from-white/10" />
                            <div className="absolute bottom-5 right-5 rounded-full border border-white/20 bg-navy/35 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
                                Personal concierge
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
