import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    ArrowRight,
    HelpCircle,
    Mail,
    MessageCircle,
    Minus,
    Plus,
    Search,
    ShieldCheck,
    Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { Faq } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { STORE } from '@/lib/constants';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SplashWater } from '@/components/ui/SplashWater';
import { PageLoader } from '@/components/ui/Loading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { buttonStyles } from '@/components/ui/Button';
import { clsx } from 'clsx';

export function FaqPage() {
    usePageTitle('FAQ');
    const location = useLocation();
    const [faqs, setFaqs] = useState<Faq[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [search, setSearch] = useState('');
    const [openId, setOpenId] = useState<number | null>(null);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<{ data: Faq[] }>('/faqs')
            .then((response) => {
                if (mounted) setFaqs(response.data);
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

    useEffect(() => {
        if (faqs.length === 0 || !location.hash) return;

        const target = decodeURIComponent(location.hash.replace(/^#/, '')).trim();
        const matched = faqs.find((faq) => faq.category.toLowerCase() === target.toLowerCase());
        if (!matched) return;

        setActiveCategory(matched.category);
        setSearch('');
        setOpenId(null);

        const timer = window.setTimeout(() => {
            document.getElementById('faq-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);

        return () => window.clearTimeout(timer);
    }, [faqs, location.hash]);

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        faqs.forEach((faq) => counts.set(faq.category, (counts.get(faq.category) ?? 0) + 1));
        return [{ name: 'Semua', count: faqs.length }, ...Array.from(counts.entries()).map(([name, count]) => ({ name, count }))];
    }, [faqs]);

    const filteredFaqs = useMemo(() => {
        const term = search.trim().toLowerCase();
        return faqs.filter((faq) => {
            const categoryMatch = activeCategory === 'Semua' || faq.category === activeCategory;
            const searchMatch =
                !term ||
                faq.question.toLowerCase().includes(term) ||
                faq.answer.toLowerCase().includes(term);
            return categoryMatch && searchMatch;
        });
    }, [faqs, activeCategory, search]);

    return (
        <div>
            <section className="relative overflow-hidden border-b border-silver-200 bg-shell">
                <div className="pointer-events-none absolute -right-32 -top-56 h-[32rem] w-[32rem] rounded-full border border-aqua/20" />
                <div className="pointer-events-none absolute -right-14 -top-24 h-[20rem] w-[20rem] rounded-full border border-aqua/15" />
                <div className="container-page relative py-8 md:py-14">
                    <Breadcrumbs items={[{ label: 'FAQ' }]} />
                    <div className="mt-7 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
                        <div>
                            <span className="eyebrow text-aqua-dark">Pusat bantuan</span>
                            <h1 className="mt-4 font-display text-5xl leading-[0.98] text-navy sm:text-6xl md:text-7xl">
                                Jawaban sebelum <span className="italic">Anda bertanya.</span>
                            </h1>
                            <p className="mt-4 max-w-xl text-sm leading-7 text-silver-600">
                                Semua yang perlu Anda ketahui tentang produk, pembayaran, pengiriman, dan layanan
                                Silver Shop.
                            </p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { icon: ShieldCheck, label: 'Keaslian' },
                                { icon: Truck, label: 'Pengiriman' },
                                { icon: MessageCircle, label: 'Dukungan' },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="flex flex-col items-center gap-2 rounded-xl border border-silver-200 bg-white px-2 py-4 text-center"
                                >
                                    <item.icon className="h-4 w-4 text-aqua-dark" />
                                    <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-silver-600">
                                        {item.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="container-page py-10 md:py-14">
                {loading ? (
                    <PageLoader label="Memuat pertanyaan…" />
                ) : error ? (
                    <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                ) : (
                    <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
                        <aside>
                            <div className="sticky top-24">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-400" />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Cari pertanyaan…"
                                        aria-label="Cari FAQ"
                                        className="w-full rounded-xl border border-silver-300 bg-white py-3 pl-10 pr-4 text-xs text-navy outline-none transition placeholder:text-silver-500 focus:border-aqua-dark focus:ring-4 focus:ring-aqua/15"
                                    />
                                </div>

                                <div className="mt-5 flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:flex-col lg:overflow-visible">
                                    {categories.map((category) => (
                                        <button
                                            key={category.name}
                                            type="button"
                                            onClick={() => {
                                                setActiveCategory(category.name);
                                                setOpenId(null);
                                            }}
                                            className={clsx(
                                                'flex shrink-0 items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left text-[11px] font-semibold transition lg:w-full',
                                                activeCategory === category.name
                                                    ? 'bg-navy text-white'
                                                    : 'border border-silver-200 bg-white text-silver-600 hover:border-silver-300 hover:text-navy lg:border-0 lg:bg-transparent',
                                            )}
                                        >
                                            {category.name}
                                            <span
                                                className={clsx(
                                                    'text-[9px] font-bold',
                                                    activeCategory === category.name
                                                        ? 'text-white/50'
                                                        : 'text-silver-400',
                                                )}
                                            >
                                                {category.count}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-8 hidden rounded-2xl border border-silver-200 bg-white p-5 lg:block">
                                    <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-aqua-dark">
                                        <HelpCircle className="h-3.5 w-3.5" />
                                        Tidak menemukan?
                                    </p>
                                    <p className="mt-2 text-xs leading-relaxed text-silver-500">
                                        Tim kami siap membantu secara personal.
                                    </p>
                                    <a
                                        href={`mailto:${STORE.email}`}
                                        className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-navy underline decoration-aqua underline-offset-4"
                                    >
                                        Hubungi kami
                                        <ArrowRight className="h-3 w-3" />
                                    </a>
                                </div>
                            </div>
                        </aside>

                        <div id="faq-content" className="scroll-mt-28">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="eyebrow text-aqua-dark">FAQ</p>
                                    <h2 className="mt-2 font-display text-3xl text-navy sm:text-4xl">
                                        {activeCategory === 'Semua' ? 'Semua pertanyaan' : activeCategory}
                                    </h2>
                                </div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-silver-500">
                                    {filteredFaqs.length} pertanyaan
                                </p>
                            </div>

                            {filteredFaqs.length === 0 ? (
                                <EmptyState
                                    className="mt-6"
                                    title="Pertanyaan tidak ditemukan"
                                    description="Coba kata kunci atau kategori lain. Anda juga dapat menghubungi tim kami langsung."
                                    action={
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearch('');
                                                setActiveCategory('Semua');
                                            }}
                                            className={buttonStyles({ variant: 'outline', size: 'sm' })}
                                        >
                                            Reset pencarian
                                        </button>
                                    }
                                />
                            ) : (
                                <div className="mt-5 divide-y divide-silver-200 overflow-hidden rounded-2xl border border-silver-200 bg-white">
                                    {filteredFaqs.map((faq) => {
                                        const open = openId === faq.id;
                                        return (
                                            <article key={faq.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenId(open ? null : faq.id)}
                                                    aria-expanded={open}
                                                    className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition hover:bg-silver-50/60 sm:px-6"
                                                >
                                                    <div>
                                                        <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-aqua-dark">
                                                            {faq.category}
                                                        </p>
                                                        <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-navy sm:text-2xl">
                                                            {faq.question}
                                                        </h3>
                                                    </div>
                                                    <span
                                                        className={clsx(
                                                            'mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border transition',
                                                            open
                                                                ? 'border-navy bg-navy text-white'
                                                                : 'border-silver-300 text-silver-500',
                                                        )}
                                                    >
                                                        {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                                                    </span>
                                                </button>
                                                <div
                                                    className={clsx(
                                                        'grid transition-all duration-300',
                                                        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                                                    )}
                                                >
                                                    <div className="overflow-hidden">
                                                        <p className="px-5 pb-5 text-sm leading-7 text-silver-600 sm:px-6 sm:pb-6 sm:pr-16">
                                                            {faq.answer}
                                                        </p>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="relative mt-6 overflow-hidden rounded-2xl bg-navy p-6 text-white sm:p-8">
                                <SplashWater className="inset-0 opacity-50" intensity="soft" />
                                <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-aqua">
                                            Masih butuh bantuan?
                                        </p>
                                        <h3 className="mt-2 font-display text-2xl sm:text-3xl">
                                            Bicara langsung dengan tim kami.
                                        </h3>
                                        <p className="mt-1.5 text-xs text-white/50">
                                            Senin–Sabtu, 09.00–18.00 WIB.
                                        </p>
                                    </div>
                                    <a
                                        href={`mailto:${STORE.email}`}
                                        className={buttonStyles({ variant: 'light', size: 'md', className: 'shrink-0' })}
                                    >
                                        <Mail className="h-4 w-4" />
                                        Kirim email
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <div className="container-page pb-16">
                <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-silver-200 bg-white px-5 py-5 sm:flex-row sm:items-center">
                    <p className="text-xs text-silver-600">
                        Sudah menemukan jawabannya? Koleksi pilihan kami menanti.
                    </p>
                    <Link to="/shop" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                        Mulai belanja
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
