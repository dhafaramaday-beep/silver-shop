import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    AlertTriangle,
    Package,
    Pencil,
    Plus,
    Search,
    Star,
    Trash2,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError, queryString } from '@/lib/api';
import type { Category, Product } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatIDR } from '@/lib/format';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Modal } from '@/components/ui/Modal';
import { clsx } from 'clsx';

interface ProductListResponse {
    data: Product[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
}

type StockFilter = 'all' | 'low' | 'out';
type StatusFilter = 'all' | 'active' | 'inactive';

export function AdminProductsPage() {
    const [searchParams] = useSearchParams();
    const [products, setProducts] = useState<Product[]>([]);
    const [meta, setMeta] = useState<ProductListResponse['meta'] | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '');
    const [query, setQuery] = useState(searchParams.get('q') ?? '');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(
        searchParams.get('status') === 'active' || searchParams.get('status') === 'inactive'
            ? (searchParams.get('status') as StatusFilter)
            : 'all',
    );
    const [stockFilter, setStockFilter] = useState<StockFilter>(
        searchParams.get('stock') === 'low' || searchParams.get('stock') === 'out'
            ? (searchParams.get('stock') as StockFilter)
            : 'all',
    );
    const [page, setPage] = useState(1);

    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    usePageTitle('Admin · Produk');

    useEffect(() => {
        let mounted = true;

        api.get<{ categories: Category[] }>('/shop-meta')
            .then((response) => {
                if (mounted) setCategories(response.categories ?? []);
            })
            .catch(() => {
                if (mounted) setCategories([]);
            });

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        const params = queryString({
            q: query || undefined,
            status: statusFilter === 'all' ? undefined : statusFilter,
            stock: stockFilter === 'all' ? undefined : stockFilter,
            page,
            per_page: 12,
        });

        api.get<ProductListResponse>(`/admin/products${params}`)
            .then((response) => {
                if (!mounted) return;
                setProducts(response.data);
                setMeta(response.meta);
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
    }, [query, statusFilter, stockFilter, page, reloadKey]);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        setPage(1);
        setQuery(searchInput.trim());
    };

    const resetFilters = () => {
        setSearchInput('');
        setQuery('');
        setStatusFilter('all');
        setStockFilter('all');
        setPage(1);
    };

    const hasFilters = query !== '' || statusFilter !== 'all' || stockFilter !== 'all';

    const deleteProduct = async () => {
        if (!deletingProduct) return;

        setDeleting(true);
        setDeleteError(null);

        try {
            await api.delete(`/admin/products/${deletingProduct.id}`);
            toast.success('Produk berhasil dihapus');
            setDeletingProduct(null);
            setReloadKey((key) => key + 1);
        } catch (err) {
            if (err instanceof ApiError) {
                setDeleteError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setDeleteError(err.message);
            } else {
                setDeleteError('Produk tidak berhasil dihapus.');
            }
        } finally {
            setDeleting(false);
        }
    };

    const openCreate = () => {
        setEditingProduct(null);
        setFormOpen(true);
    };

    const openEdit = (product: Product) => {
        setEditingProduct(product);
        setFormOpen(true);
    };

    const stockBadge = (stock: number) => {
        if (stock === 0) {
            return <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[8px] font-bold uppercase text-rose-600">Habis</span>;
        }
        if (stock <= 5) {
            return (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[8px] font-bold uppercase text-amber-700">
                    Sisa {stock}
                </span>
            );
        }
        return <span className="text-[10px] font-semibold text-navy">{stock}</span>;
    };

    return (
        <>
            <AdminPageHeader
                eyebrow="Katalog"
                title="Produk"
                description="Kelola koleksi, harga, stok, dan visibilitas produk di toko."
                actions={
                    <>
                        <span className="hidden rounded-full border border-silver-300 bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-500 sm:inline-flex">
                            {meta ? `${meta.total} produk` : 'Memuat…'}
                        </span>
                        <Button onClick={openCreate} size="sm">
                            <Plus className="h-3.5 w-3.5" />
                            Tambah produk
                        </Button>
                    </>
                }
            />

            <div className="rounded-2xl border border-silver-200 bg-white">
                <div className="border-b border-silver-200 p-4">
                    <form onSubmit={submitSearch} className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-silver-400" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                                placeholder="Cari nama, brand, atau SKU…"
                                className="h-10 w-full rounded-full border border-silver-300 bg-silver-50/50 pl-10 pr-4 text-xs text-navy outline-none transition placeholder:text-silver-400 focus:border-navy focus:bg-white focus:ring-2 focus:ring-aqua/20"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:flex">
                            <select
                                value={statusFilter}
                                onChange={(event) => {
                                    setStatusFilter(event.target.value as StatusFilter);
                                    setPage(1);
                                }}
                                className="h-10 rounded-full border border-silver-300 bg-white px-4 text-[10px] font-semibold text-silver-600 outline-none focus:border-navy"
                                aria-label="Filter status"
                            >
                                <option value="all">Semua status</option>
                                <option value="active">Aktif</option>
                                <option value="inactive">Nonaktif</option>
                            </select>
                            <select
                                value={stockFilter}
                                onChange={(event) => {
                                    setStockFilter(event.target.value as StockFilter);
                                    setPage(1);
                                }}
                                className="h-10 rounded-full border border-silver-300 bg-white px-4 text-[10px] font-semibold text-silver-600 outline-none focus:border-navy"
                                aria-label="Filter stok"
                            >
                                <option value="all">Semua stok</option>
                                <option value="low">Stok rendah</option>
                                <option value="out">Stok habis</option>
                            </select>
                            {hasFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-500 transition hover:text-navy"
                                >
                                    <X className="h-3 w-3" />
                                    Reset
                                </button>
                            )}
                        </div>
                        <Button type="submit" variant="outline" size="sm" className="hidden sm:inline-flex">
                            Cari
                        </Button>
                    </form>
                </div>

                {loading ? (
                    <div className="space-y-2 p-4">
                        {[1, 2, 3, 4, 5].map((item) => (
                            <div key={item} className="flex animate-pulse items-center gap-3 rounded-xl border border-silver-100 p-3">
                                <div className="h-14 w-12 rounded-lg bg-silver-100" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-2.5 w-1/3 rounded bg-silver-100" />
                                    <div className="h-2 w-1/4 rounded bg-silver-100" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                ) : products.length === 0 ? (
                    <EmptyState
                        icon={<Package className="h-6 w-6" />}
                        title={hasFilters ? 'Produk tidak ditemukan' : 'Belum ada produk'}
                        description={
                            hasFilters
                                ? 'Coba ubah kata kunci atau filter yang dipilih.'
                                : 'Tambahkan produk pertama untuk mulai mengisi katalog Silver Shop.'
                        }
                        action={
                            hasFilters ? (
                                <Button variant="outline" size="sm" onClick={resetFilters}>
                                    Reset filter
                                </Button>
                            ) : (
                                <Button size="sm" onClick={openCreate}>
                                    <Plus className="h-3.5 w-3.5" />
                                    Tambah produk
                                </Button>
                            )
                        }
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[860px] text-left">
                                <thead>
                                    <tr className="border-b border-silver-200 bg-silver-50/70">
                                        <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                            Produk
                                        </th>
                                        <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                            Kategori
                                        </th>
                                        <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                            Harga
                                        </th>
                                        <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                            Stok
                                        </th>
                                        <th className="px-4 py-3 text-[8px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-right text-[8px] font-bold uppercase tracking-[0.12em] text-silver-500">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-silver-100">
                                    {products.map((product) => (
                                        <tr key={product.id} className="group transition hover:bg-silver-50/50">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-silver-100">
                                                        <img
                                                            src={product.image_url}
                                                            alt={product.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <Link
                                                            to={`/produk/${product.slug}`}
                                                            target="_blank"
                                                            className="block max-w-[16rem] truncate text-[11px] font-bold text-navy hover:text-aqua-dark"
                                                        >
                                                            {product.name}
                                                        </Link>
                                                        <p className="mt-0.5 text-[9px] text-silver-400">
                                                            {product.brand} · {product.sku}
                                                        </p>
                                                        {product.is_featured && (
                                                            <span className="mt-1 inline-flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.06em] text-amber-600">
                                                                <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                                                                Unggulan
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-[10px] text-silver-600">
                                                    {product.category?.name ?? '—'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-[10px] font-bold text-navy">{formatIDR(product.price)}</p>
                                                {product.compare_at_price && (
                                                    <p className="mt-0.5 text-[8px] text-silver-400 line-through">
                                                        {formatIDR(product.compare_at_price)}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">{stockBadge(product.stock)}</td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={clsx(
                                                        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.04em]',
                                                        product.is_active
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-silver-100 text-silver-500',
                                                    )}
                                                >
                                                    <span
                                                        className={clsx(
                                                            'h-1.5 w-1.5 rounded-full',
                                                            product.is_active ? 'bg-emerald-500' : 'bg-silver-400',
                                                        )}
                                                    />
                                                    {product.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(product)}
                                                        className="grid h-8 w-8 place-items-center rounded-full text-silver-500 transition hover:bg-navy hover:text-white"
                                                        aria-label={`Edit ${product.name}`}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setDeleteError(null);
                                                            setDeletingProduct(product);
                                                        }}
                                                        className="grid h-8 w-8 place-items-center rounded-full text-silver-500 transition hover:bg-rose-50 hover:text-rose-600"
                                                        aria-label={`Hapus ${product.name}`}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {meta && meta.last_page > 1 && (
                            <div className="border-t border-silver-200 px-4 py-4">
                                <Pagination
                                    currentPage={meta.current_page}
                                    lastPage={meta.last_page}
                                    onPageChange={(nextPage) => {
                                        setPage(nextPage);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>

            <ProductFormModal
                open={formOpen}
                product={editingProduct}
                categories={categories}
                onClose={() => setFormOpen(false)}
                onSaved={() => {
                    setFormOpen(false);
                    setReloadKey((key) => key + 1);
                }}
            />

            <Modal
                open={deletingProduct !== null}
                onClose={() => setDeletingProduct(null)}
                title="Hapus produk?"
                description={deletingProduct?.name}
                size="sm"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setDeletingProduct(null)} disabled={deleting}>
                            Batal
                        </Button>
                        <Button variant="danger" loading={deleting} onClick={deleteProduct}>
                            Hapus produk
                        </Button>
                    </div>
                }
            >
                <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <p className="text-xs leading-relaxed text-rose-700">
                        Produk akan dihapus permanen dari katalog. Foto produk juga ikut dihapus. Riwayat pesanan
                        yang sudah ada tidak akan berubah.
                    </p>
                </div>
                {deleteError && (
                    <p className="mt-3 rounded-lg border border-rose-200 bg-white p-2.5 text-[10px] text-rose-600">
                        {deleteError}
                    </p>
                )}
            </Modal>
        </>
    );
}
