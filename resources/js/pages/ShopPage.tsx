import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    ArrowRight,
    ChevronDown,
    Filter,
    Search,
    SearchX,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { queryString } from '@/lib/api';
import type { Paginated, Product, ShopMeta } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatIDR } from '@/lib/format';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProductCard } from '@/components/shop/ProductCard';
import { Pagination } from '@/components/ui/Pagination';
import { CardSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { inputClass } from '@/components/ui/Form';
import { clsx } from 'clsx';

const sortOptions = [
    { value: 'featured', label: 'Paling relevan' },
    { value: 'newest', label: 'Terbaru' },
    { value: 'price_low', label: 'Harga: rendah ke tinggi' },
    { value: 'price_high', label: 'Harga: tinggi ke rendah' },
    { value: 'name', label: 'Nama A–Z' },
];

const filterKeys = ['category', 'brand', 'min_price', 'max_price', 'availability'] as const;

function FilterPanel({
    meta,
    params,
    onChange,
    onClear,
    onApply,
}: {
    meta: ShopMeta | null;
    params: URLSearchParams;
    onChange: (updates: Record<string, string | null>) => void;
    onClear: () => void;
    onApply?: () => void;
}) {
    const category = params.get('category');
    const brand = params.get('brand');
    const availability = params.get('availability');
    const minParam = params.get('min_price') ?? '';
    const maxParam = params.get('max_price') ?? '';
    const [minPrice, setMinPrice] = useState(minParam);
    const [maxPrice, setMaxPrice] = useState(maxParam);

    useEffect(() => {
        setMinPrice(minParam);
        setMaxPrice(maxParam);
    }, [minParam, maxParam]);

    const applyPrice = () => {
        onChange({
            min_price: minPrice.trim() === '' ? null : minPrice,
            max_price: maxPrice.trim() === '' ? null : maxPrice,
        });
        onApply?.();
    };

    return (
        <div className="space-y-7">
            <div className="flex items-center justify-between gap-4">
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-navy">
                    <Filter className="h-4 w-4 text-aqua-dark" />
                    Filter
                </p>
                <button
                    type="button"
                    onClick={onClear}
                    className="text-[10px] font-bold uppercase tracking-[0.12em] text-silver-500 transition hover:text-rose-600"
                >
                    Hapus semua
                </button>
            </div>

            <div>
                <h3 className="filter-label">Kategori</h3>
                <div className="mt-3 space-y-1">
                    <button
                        type="button"
                        onClick={() => onChange({ category: null })}
                        className={clsx(
                            'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition',
                            !category ? 'bg-navy text-white' : 'text-silver-600 hover:bg-silver-100 hover:text-navy',
                        )}
                    >
                        Semua kategori
                        {meta && (
                            <span className={clsx('text-[9px] font-bold', !category ? 'text-white/50' : 'text-silver-400')}>
                                {meta.categories.reduce((total, item) => total + (item.products_count ?? 0), 0)}
                            </span>
                        )}
                    </button>
                    {!meta
                        ? Array.from({ length: 4 }).map((_, index) => (
                              <div key={index} className="mx-3 h-8 animate-pulse rounded-lg bg-silver-100" />
                          ))
                        : meta.categories.map((item) => (
                              <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => onChange({ category: item.slug })}
                                  className={clsx(
                                      'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition',
                                      category === item.slug
                                          ? 'bg-navy text-white'
                                          : 'text-silver-600 hover:bg-silver-100 hover:text-navy',
                                  )}
                              >
                                  {item.name}
                                  <span
                                      className={clsx(
                                          'text-[9px] font-bold',
                                          category === item.slug ? 'text-white/50' : 'text-silver-400',
                                      )}
                                  >
                                      {item.products_count ?? 0}
                                  </span>
                              </button>
                          ))}
                </div>
            </div>

            <div className="border-t border-silver-200 pt-6">
                <h3 className="filter-label">Brand</h3>
                <div className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1 scrollbar-thin">
                    {!meta
                        ? Array.from({ length: 5 }).map((_, index) => (
                              <div key={index} className="h-7 animate-pulse rounded bg-silver-100" />
                          ))
                        : meta.brands.map((item) => (
                              <button
                                  key={item}
                                  type="button"
                                  onClick={() => onChange({ brand: brand === item ? null : item })}
                                  className={clsx(
                                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
                                      brand === item ? 'text-navy' : 'text-silver-600 hover:text-navy',
                                  )}
                              >
                                  <span
                                      className={clsx(
                                          'grid h-3.5 w-3.5 shrink-0 place-items-center rounded border transition',
                                          brand === item
                                              ? 'border-navy bg-navy text-white'
                                              : 'border-silver-300 bg-white',
                                      )}
                                  >
                                      {brand === item && (
                                          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
                                              <path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" strokeWidth="1.7" />
                                          </svg>
                                      )}
                                  </span>
                                  {item}
                              </button>
                          ))}
                </div>
            </div>

            <div className="border-t border-silver-200 pt-6">
                <h3 className="filter-label">Ketersediaan</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                    {[
                        { value: 'in_stock', label: 'Tersedia' },
                        { value: 'out_of_stock', label: 'Habis' },
                    ].map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() =>
                                onChange({ availability: availability === item.value ? null : item.value })
                            }
                            className={clsx(
                                'rounded-full border px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] transition',
                                availability === item.value
                                    ? 'border-navy bg-navy text-white'
                                    : 'border-silver-300 bg-white text-silver-600 hover:border-navy hover:text-navy',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="border-t border-silver-200 pt-6">
                <h3 className="filter-label">Rentang harga</h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                        <label className="sr-only" htmlFor="min-price">
                            Harga minimum
                        </label>
                        <input
                            id="min-price"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            step={100000}
                            placeholder="Minimal"
                            value={minPrice}
                            onChange={(event) => setMinPrice(event.target.value)}
                            className={clsx(inputClass, 'px-3 py-2 text-xs')}
                        />
                    </div>
                    <div>
                        <label className="sr-only" htmlFor="max-price">
                            Harga maksimum
                        </label>
                        <input
                            id="max-price"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            step={100000}
                            placeholder="Maksimal"
                            value={maxPrice}
                            onChange={(event) => setMaxPrice(event.target.value)}
                            className={clsx(inputClass, 'px-3 py-2 text-xs')}
                        />
                    </div>
                </div>
                {meta && (
                    <p className="mt-2 text-[10px] leading-relaxed text-silver-500">
                        Koleksi: {formatIDR(meta.price_range.min)} – {formatIDR(meta.price_range.max)}
                    </p>
                )}
                <button
                    type="button"
                    onClick={applyPrice}
                    className="mt-3 w-full rounded-lg border border-silver-300 bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy transition hover:border-navy hover:bg-navy hover:text-white"
                >
                    Terapkan harga
                </button>
            </div>

            {onApply && (
                <div className="border-t border-silver-200 pt-5 lg:hidden">
                    <Button className="w-full" onClick={onApply}>
                        Tampilkan hasil
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>
            )}
        </div>
    );
}

export function ShopPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [meta, setMeta] = useState<ShopMeta | null>(null);
    const [metaError, setMetaError] = useState(false);
    const [products, setProducts] = useState<Paginated<Product> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [mobileSortOpen, setMobileSortOpen] = useState(false);

    const categorySlug = searchParams.get('category');
    const activeCategory = meta?.categories.find((category) => category.slug === categorySlug);
    usePageTitle(activeCategory?.name ?? 'Koleksi');

    const q = searchParams.get('q') ?? '';
    const sort = searchParams.get('sort') ?? 'featured';
    const [search, setSearch] = useState(q);
    const resultsRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setSearch(q);
    }, [q]);

    useEffect(() => {
        let mounted = true;

        api.get<ShopMeta>('/shop-meta')
            .then((response) => {
                if (mounted) setMeta(response);
            })
            .catch(() => {
                if (mounted) setMetaError(true);
            });

        return () => {
            mounted = false;
        };
    }, []);

    const paramsKey = searchParams.toString();

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        const requestParams: Record<string, string | number | null | undefined> = {
            q: searchParams.get('q'),
            category: searchParams.get('category'),
            brand: searchParams.get('brand'),
            min_price: searchParams.get('min_price'),
            max_price: searchParams.get('max_price'),
            availability: searchParams.get('availability'),
            sort: searchParams.get('sort') ?? 'featured',
            page: searchParams.get('page') ?? 1,
            per_page: 12,
        };

        api.get<Paginated<Product>>(`/products${queryString(requestParams)}`)
            .then((response) => {
                if (mounted) setProducts(response);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paramsKey, reloadKey]);

    const updateParams = (updates: Record<string, string | null>) => {
        const next = new URLSearchParams(searchParams);

        if (!('page' in updates)) {
            next.delete('page');
        }

        Object.entries(updates).forEach(([key, value]) => {
            if (value === null || value === '') {
                next.delete(key);
            } else {
                next.set(key, value);
            }
        });

        setSearchParams(next);
    };

    const clearFilters = () => {
        setSearch('');
        setSearchParams({});
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        updateParams({ q: search.trim() || null });
    };

    const activeFilterCount =
        filterKeys.filter((key) => searchParams.get(key)).length + (q ? 1 : 0);

    const activeBrand = searchParams.get('brand');
    const activeAvailability = searchParams.get('availability');
    const minPrice = searchParams.get('min_price');
    const maxPrice = searchParams.get('max_price');

    const activeChips: { key: string; label: string; clear: Record<string, string | null> }[] = [];
    if (q) activeChips.push({ key: 'q', label: `“${q}”`, clear: { q: null } });
    if (activeCategory) {
        activeChips.push({ key: 'category', label: activeCategory.name, clear: { category: null } });
    }
    if (activeBrand) activeChips.push({ key: 'brand', label: activeBrand, clear: { brand: null } });
    if (activeAvailability) {
        activeChips.push({
            key: 'availability',
            label: activeAvailability === 'in_stock' ? 'Tersedia' : 'Habis',
            clear: { availability: null },
        });
    }
    if (minPrice || maxPrice) {
        activeChips.push({
            key: 'price',
            label:
                minPrice && maxPrice
                    ? `${formatIDR(Number(minPrice))} – ${formatIDR(Number(maxPrice))}`
                    : minPrice
                      ? `≥ ${formatIDR(Number(minPrice))}`
                      : `≤ ${formatIDR(Number(maxPrice))}`,
            clear: { min_price: null, max_price: null },
        });
    }

    return (
        <div>
            <section className="relative overflow-hidden border-b border-silver-200 bg-shell">
                <div className="pointer-events-none absolute -right-28 -top-40 h-[26rem] w-[26rem] rounded-full border border-aqua/20" />
                <div className="pointer-events-none absolute -right-10 -top-20 h-[17rem] w-[17rem] rounded-full border border-aqua/15" />
                <div className="pointer-events-none absolute -right-8 top-8 h-44 w-44 rounded-full bg-aqua/10 blur-2xl" />
                <div className="container-page relative py-9 md:py-14">
                    <Breadcrumbs
                        items={[{ label: 'Koleksi', href: '/shop' }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]}
                    />
                    <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="eyebrow text-aqua-dark">Silver collection</p>
                            <h1 className="mt-3 font-display text-5xl leading-none tracking-[-0.02em] text-navy sm:text-6xl md:text-7xl">
                                {activeCategory?.name ?? 'Semua koleksi'}
                            </h1>
                            <p className="mt-4 max-w-xl text-sm leading-7 text-silver-600">
                                {activeCategory?.description ??
                                    'Jam tangan terkurasi untuk setiap karakter, aktivitas, dan momen. Temukan yang paling terasa seperti Anda.'}
                            </p>
                        </div>
                        <div className="flex items-center gap-4 md:pb-1">
                            <div className="hidden text-right sm:block">
                                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-silver-400">
                                    Total koleksi
                                </p>
                                <p className="mt-1 font-display text-3xl text-navy">{products?.meta.total ?? '—'}</p>
                            </div>
                            <span className="hidden h-11 w-px bg-silver-300 sm:block" />
                            <div className="text-right">
                                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-silver-400">
                                    Dikurasi di
                                </p>
                                <p className="mt-1 text-xs font-bold uppercase tracking-[0.08em] text-navy">
                                    Jakarta, ID
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="container-page py-8 md:py-12">
                <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[255px_minmax(0,1fr)] xl:gap-14">
                    <aside className="hidden lg:block">
                        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-silver-200 bg-white p-5 pb-7 scrollbar-thin">
                            {metaError && !meta ? (
                                <p className="text-xs leading-relaxed text-silver-500">
                                    Filter tidak dapat dimuat. Gunakan pencarian atau muat ulang halaman.
                                </p>
                            ) : (
                                <FilterPanel
                                    meta={meta}
                                    params={searchParams}
                                    onChange={updateParams}
                                    onClear={clearFilters}
                                />
                            )}
                        </div>
                    </aside>

                    <div ref={resultsRef} className="min-w-0 scroll-mt-24">
                        <div className="flex flex-col gap-3 rounded-2xl border border-silver-200 bg-white p-2.5 sm:flex-row sm:items-center">
                            <form onSubmit={submitSearch} className="relative min-w-0 flex-1">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari nama, brand, atau SKU…"
                                    aria-label="Cari produk"
                                    className="w-full rounded-xl border-0 bg-silver-50 py-3 pl-10 pr-10 text-xs font-medium text-navy outline-none ring-1 ring-transparent transition placeholder:text-silver-500 focus:bg-white focus:ring-aqua-dark/30"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            if (q) updateParams({ q: null });
                                        }}
                                        className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-silver-400 transition hover:bg-silver-200 hover:text-navy"
                                        aria-label="Hapus pencarian"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </form>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setFiltersOpen(true)}
                                    className="relative inline-flex min-h-10 items-center gap-2 rounded-xl border border-silver-200 bg-white px-4 text-[10px] font-bold uppercase tracking-[0.1em] text-navy lg:hidden"
                                >
                                    <SlidersHorizontal className="h-3.5 w-3.5" />
                                    Filter
                                    {activeFilterCount > 0 && (
                                        <span className="grid h-5 w-5 place-items-center rounded-full bg-navy text-[9px] text-white">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>

                                <div className="relative hidden sm:block">
                                    <select
                                        value={sort}
                                        onChange={(event) => updateParams({ sort: event.target.value })}
                                        aria-label="Urutkan produk"
                                        className="h-10 appearance-none rounded-xl border border-silver-200 bg-white pl-4 pr-9 text-[10px] font-bold uppercase tracking-[0.08em] text-navy outline-none transition focus:border-aqua-dark"
                                    >
                                        {sortOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-silver-500" />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setMobileSortOpen((open) => !open)}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-silver-200 text-navy sm:hidden"
                                    aria-label="Urutkan produk"
                                    aria-expanded={mobileSortOpen}
                                >
                                    <ChevronDown className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {mobileSortOpen && (
                            <div className="mt-2 rounded-xl border border-silver-200 bg-white p-2 shadow-soft sm:hidden">
                                {sortOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => {
                                            updateParams({ sort: option.value });
                                            setMobileSortOpen(false);
                                        }}
                                        className={clsx(
                                            'block w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition',
                                            sort === option.value
                                                ? 'bg-silver-100 text-navy'
                                                : 'text-silver-600 hover:bg-silver-50',
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.11em] text-silver-500">
                                {loading
                                    ? 'Memuat koleksi…'
                                    : `${products?.meta.total ?? 0} produk ditemukan`}
                            </p>
                            {activeChips.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {activeChips.map((chip) => (
                                        <button
                                            key={chip.key}
                                            type="button"
                                            onClick={() => updateParams(chip.clear)}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-silver-300 bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-silver-600 transition hover:border-navy hover:text-navy"
                                        >
                                            {chip.label}
                                            <X className="h-3 w-3" />
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="text-[9px] font-bold uppercase tracking-[0.1em] text-aqua-dark underline decoration-aqua/40 underline-offset-4 hover:text-navy"
                                    >
                                        Bersihkan
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="mt-5">
                            {error ? (
                                <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                            ) : loading && !products ? (
                                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                                    {Array.from({ length: 9 }).map((_, index) => (
                                        <CardSkeleton key={index} />
                                    ))}
                                </div>
                            ) : products && products.data.length === 0 ? (
                                <EmptyState
                                    icon={<SearchX className="h-6 w-6" />}
                                    title="Belum ada yang cocok"
                                    description="Coba kata kunci lain atau longgarkan filter untuk menemukan koleksi yang Anda cari."
                                    action={
                                        <Button variant="outline" onClick={clearFilters}>
                                            Hapus semua filter
                                        </Button>
                                    }
                                />
                            ) : products ? (
                                <>
                                    <div
                                        className={clsx(
                                            'grid grid-cols-2 gap-4 transition-opacity duration-300 md:grid-cols-3 md:gap-6',
                                            loading && 'pointer-events-none opacity-50',
                                        )}
                                    >
                                        {products.data.map((product, index) => (
                                            <ProductCard key={product.id} product={product} priority={index < 3} />
                                        ))}
                                    </div>

                                    <div className="mt-12 flex flex-col items-center gap-4">
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-silver-500">
                                            Menampilkan {products.meta.from ?? 0}–{products.meta.to ?? 0} dari{' '}
                                            {products.meta.total} produk
                                        </p>
                                        <Pagination
                                            currentPage={products.meta.current_page}
                                            lastPage={products.meta.last_page}
                                            onPageChange={(nextPage) => {
                                                updateParams({ page: nextPage > 1 ? String(nextPage) : null });
                                                window.setTimeout(
                                                    () => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
                                                    50,
                                                );
                                            }}
                                        />
                                    </div>
                                </>
                            ) : null}
                        </div>
                    </div>
                </div>
            </section>

            <div className="container-page pb-16">
                <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-silver-200 bg-silver-50 px-6 py-7 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-aqua-dark">
                            Butuh rekomendasi?
                        </p>
                        <p className="mt-1.5 font-display text-2xl text-navy">Kami bantu temukan yang tepat.</p>
                    </div>
                    <Link to="/faq" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                        Lihat panduan
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>

            <Modal
                open={filtersOpen}
                onClose={() => setFiltersOpen(false)}
                title="Filter koleksi"
                description="Persempit pilihan sesuai preferensi Anda."
                size="sm"
            >
                <FilterPanel
                    meta={meta}
                    params={searchParams}
                    onChange={updateParams}
                    onClear={clearFilters}
                    onApply={() => setFiltersOpen(false)}
                />
            </Modal>
        </div>
    );
}
