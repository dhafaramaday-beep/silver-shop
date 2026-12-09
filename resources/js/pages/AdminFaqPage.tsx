import { useEffect, useMemo, useState } from 'react';
import {
    AlertTriangle,
    HelpCircle,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Faq } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { FaqFormModal } from '@/components/admin/FaqFormModal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Modal } from '@/components/ui/Modal';
import { clsx } from 'clsx';

type StatusFilter = 'all' | 'active' | 'inactive';

export function AdminFaqPage() {
    const [faqs, setFaqs] = useState<Faq[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const [formOpen, setFormOpen] = useState(false);
    const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
    const [deletingFaq, setDeletingFaq] = useState<Faq | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    usePageTitle('Admin · FAQ');

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<{ data: Faq[] }>('/admin/faqs')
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

    const categories = useMemo(
        () => Array.from(new Set(faqs.map((faq) => faq.category))).sort((a, b) => a.localeCompare(b)),
        [faqs],
    );

    const filteredFaqs = useMemo(() => {
        const term = search.trim().toLowerCase();

        return faqs.filter((faq) => {
            const categoryMatch = categoryFilter === 'all' || faq.category === categoryFilter;
            const statusMatch =
                statusFilter === 'all' ||
                (statusFilter === 'active' ? faq.is_active : !faq.is_active);
            const searchMatch =
                term === '' ||
                faq.question.toLowerCase().includes(term) ||
                faq.answer.toLowerCase().includes(term) ||
                faq.category.toLowerCase().includes(term);

            return categoryMatch && statusMatch && searchMatch;
        });
    }, [faqs, categoryFilter, statusFilter, search]);

    const groupedFaqs = useMemo(() => {
        const groups = new Map<string, Faq[]>();
        filteredFaqs.forEach((faq) => {
            groups.set(faq.category, [...(groups.get(faq.category) ?? []), faq]);
        });
        return Array.from(groups.entries());
    }, [filteredFaqs]);

    const activeCount = faqs.filter((faq) => faq.is_active).length;
    const hasFilters = search.trim() !== '' || categoryFilter !== 'all' || statusFilter !== 'all';

    const resetFilters = () => {
        setSearch('');
        setCategoryFilter('all');
        setStatusFilter('all');
    };

    const openCreate = () => {
        setEditingFaq(null);
        setFormOpen(true);
    };

    const openEdit = (faq: Faq) => {
        setEditingFaq(faq);
        setFormOpen(true);
    };

    const deleteFaq = async () => {
        if (!deletingFaq) return;

        setDeleting(true);
        setDeleteError(null);

        try {
            await api.delete(`/admin/faqs/${deletingFaq.id}`);
            toast.success('FAQ berhasil dihapus');
            setDeletingFaq(null);
            setReloadKey((key) => key + 1);
        } catch (err) {
            if (err instanceof ApiError) {
                setDeleteError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setDeleteError(err.message);
            } else {
                setDeleteError('FAQ tidak berhasil dihapus.');
            }
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <AdminPageHeader
                eyebrow="Pusat bantuan"
                title="FAQ"
                description="Kelola pertanyaan umum yang tampil di pusat bantuan toko."
                actions={
                    <Button onClick={openCreate} size="sm">
                        <Plus className="h-3.5 w-3.5" />
                        Tambah FAQ
                    </Button>
                }
            />

            <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-silver-300 bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-500">
                    {faqs.length} pertanyaan
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-emerald-700">
                    {activeCount} aktif
                </span>
                <span className="rounded-full border border-silver-200 bg-silver-50 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-500">
                    {categories.length} kategori
                </span>
            </div>

            <div className="rounded-2xl border border-silver-200 bg-white">
                <div className="border-b border-silver-200 p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-silver-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari pertanyaan atau jawaban…"
                                className="h-10 w-full rounded-full border border-silver-300 bg-silver-50/50 pl-10 pr-4 text-xs text-navy outline-none transition placeholder:text-silver-400 focus:border-navy focus:bg-white focus:ring-2 focus:ring-aqua/20"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:flex">
                            <select
                                value={categoryFilter}
                                onChange={(event) => setCategoryFilter(event.target.value)}
                                className="h-10 rounded-full border border-silver-300 bg-white px-4 text-[10px] font-semibold text-silver-600 outline-none focus:border-navy"
                                aria-label="Filter kategori"
                            >
                                <option value="all">Semua kategori</option>
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                                className="h-10 rounded-full border border-silver-300 bg-white px-4 text-[10px] font-semibold text-silver-600 outline-none focus:border-navy"
                                aria-label="Filter status"
                            >
                                <option value="all">Semua status</option>
                                <option value="active">Aktif</option>
                                <option value="inactive">Nonaktif</option>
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
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3 p-4">
                        {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="animate-pulse rounded-xl border border-silver-100 p-4">
                                <div className="h-2 w-20 rounded bg-silver-100" />
                                <div className="mt-3 h-3 w-2/3 rounded bg-silver-100" />
                                <div className="mt-2 h-2 w-full rounded bg-silver-100" />
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                ) : faqs.length === 0 ? (
                    <EmptyState
                        icon={<HelpCircle className="h-6 w-6" />}
                        title="Belum ada FAQ"
                        description="Tambahkan pertanyaan umum pertama untuk membantu pelanggan."
                        action={
                            <Button size="sm" onClick={openCreate}>
                                <Plus className="h-3.5 w-3.5" />
                                Tambah FAQ
                            </Button>
                        }
                    />
                ) : filteredFaqs.length === 0 ? (
                    <EmptyState
                        icon={<Search className="h-6 w-6" />}
                        title="Tidak ada hasil"
                        description="Coba ubah kata kunci atau filter yang dipilih."
                        action={
                            <Button variant="outline" size="sm" onClick={resetFilters}>
                                Reset filter
                            </Button>
                        }
                    />
                ) : (
                    <div className="space-y-6 p-4 sm:p-5">
                        {groupedFaqs.map(([category, items]) => (
                            <section key={category}>
                                <div className="mb-2.5 flex items-center justify-between gap-3">
                                    <h2 className="text-[9px] font-bold uppercase tracking-[0.14em] text-aqua-dark">
                                        {category}
                                    </h2>
                                    <span className="text-[8px] font-semibold uppercase tracking-[0.08em] text-silver-400">
                                        {items.length} pertanyaan
                                    </span>
                                </div>
                                <div className="divide-y divide-silver-100 overflow-hidden rounded-xl border border-silver-200">
                                    {items.map((faq) => (
                                        <article key={faq.id} className="group p-4 transition hover:bg-silver-50/50">
                                            <div className="flex items-start gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-[11px] font-bold leading-snug text-navy">
                                                            {faq.question}
                                                        </h3>
                                                        <span
                                                            className={clsx(
                                                                'rounded-full px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.05em]',
                                                                faq.is_active
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : 'bg-silver-100 text-silver-500',
                                                            )}
                                                        >
                                                            {faq.is_active ? 'Aktif' : 'Nonaktif'}
                                                        </span>
                                                        <span className="rounded-full bg-silver-50 px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.05em] text-silver-400">
                                                            Urutan {faq.sort_order}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-silver-500">
                                                        {faq.answer}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(faq)}
                                                        className="grid h-8 w-8 place-items-center rounded-full text-silver-500 transition hover:bg-navy hover:text-white"
                                                        aria-label={`Edit ${faq.question}`}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setDeleteError(null);
                                                            setDeletingFaq(faq);
                                                        }}
                                                        className="grid h-8 w-8 place-items-center rounded-full text-silver-500 transition hover:bg-rose-50 hover:text-rose-600"
                                                        aria-label={`Hapus ${faq.question}`}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>

            <FaqFormModal
                open={formOpen}
                faq={editingFaq}
                categories={categories}
                onClose={() => setFormOpen(false)}
                onSaved={() => {
                    setFormOpen(false);
                    setReloadKey((key) => key + 1);
                }}
            />

            <Modal
                open={deletingFaq !== null}
                onClose={() => setDeletingFaq(null)}
                title="Hapus FAQ?"
                description={deletingFaq?.question}
                size="sm"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setDeletingFaq(null)} disabled={deleting}>
                            Batal
                        </Button>
                        <Button variant="danger" loading={deleting} onClick={deleteFaq}>
                            Hapus FAQ
                        </Button>
                    </div>
                }
            >
                <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <p className="text-xs leading-relaxed text-rose-700">
                        FAQ akan dihapus permanen dari pusat bantuan. Tindakan ini tidak dapat dibatalkan.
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
