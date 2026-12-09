import { useEffect, useState } from 'react';
import {
    AlertTriangle,
    CalendarDays,
    Megaphone,
    Pencil,
    Plus,
    Star,
    Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Promotion } from '@/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate } from '@/lib/format';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { PromotionFormModal } from '@/components/admin/PromotionFormModal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Modal } from '@/components/ui/Modal';
import { clsx } from 'clsx';

const scheduleState = (promotion: Promotion) => {
    const now = Date.now();

    if (!promotion.is_active) return { label: 'Nonaktif', tone: 'bg-silver-100 text-silver-500' };
    if (promotion.starts_at && new Date(promotion.starts_at).getTime() > now) {
        return { label: 'Terjadwal', tone: 'bg-sky-50 text-sky-700' };
    }
    if (promotion.ends_at && new Date(promotion.ends_at).getTime() < now) {
        return { label: 'Berakhir', tone: 'bg-amber-50 text-amber-700' };
    }
    return { label: 'Tayang', tone: 'bg-emerald-50 text-emerald-700' };
};

export function AdminPromotionsPage() {
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [formOpen, setFormOpen] = useState(false);
    const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
    const [deletingPromotion, setDeletingPromotion] = useState<Promotion | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    usePageTitle('Admin · Promosi');

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        api.get<{ data: Promotion[] }>('/admin/promotions')
            .then((response) => {
                if (mounted) setPromotions(response.data);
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

    const activeCount = promotions.filter((promotion) => promotion.is_active).length;
    const liveCount = promotions.filter((promotion) => scheduleState(promotion).label === 'Tayang').length;

    const openCreate = () => {
        setEditingPromotion(null);
        setFormOpen(true);
    };

    const openEdit = (promotion: Promotion) => {
        setEditingPromotion(promotion);
        setFormOpen(true);
    };

    const deletePromotion = async () => {
        if (!deletingPromotion) return;

        setDeleting(true);
        setDeleteError(null);

        try {
            await api.delete(`/admin/promotions/${deletingPromotion.id}`);
            toast.success('Promosi berhasil dihapus');
            setDeletingPromotion(null);
            setReloadKey((key) => key + 1);
        } catch (err) {
            if (err instanceof ApiError) {
                setDeleteError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setDeleteError(err.message);
            } else {
                setDeleteError('Promosi tidak berhasil dihapus.');
            }
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <AdminPageHeader
                eyebrow="Marketing"
                title="Promosi"
                description="Kelola banner hero, penawaran musiman, dan jadwal tayang promosi."
                actions={
                    <Button onClick={openCreate} size="sm">
                        <Plus className="h-3.5 w-3.5" />
                        Tambah promosi
                    </Button>
                }
            />

            <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-silver-300 bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-500">
                    {promotions.length} total
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-emerald-700">
                    {liveCount} tayang
                </span>
                <span className="rounded-full border border-silver-200 bg-silver-50 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-silver-500">
                    {activeCount} aktif
                </span>
            </div>

            {loading ? (
                <div className="grid gap-4 md:grid-cols-2">
                    {[1, 2, 3, 4].map((item) => (
                        <div key={item} className="animate-pulse overflow-hidden rounded-2xl border border-silver-200 bg-white">
                            <div className="aspect-[16/6] bg-silver-100" />
                            <div className="space-y-3 p-5">
                                <div className="h-3 w-1/3 rounded bg-silver-100" />
                                <div className="h-2.5 w-2/3 rounded bg-silver-100" />
                                <div className="h-2 w-full rounded bg-silver-100" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : error ? (
                <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
            ) : promotions.length === 0 ? (
                <div className="rounded-2xl border border-silver-200 bg-white">
                    <EmptyState
                        icon={<Megaphone className="h-6 w-6" />}
                        title="Belum ada promosi"
                        description="Buat banner promosi pertama untuk tampil di halaman beranda."
                        action={
                            <Button size="sm" onClick={openCreate}>
                                <Plus className="h-3.5 w-3.5" />
                                Tambah promosi
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="grid items-start gap-4 md:grid-cols-2">
                    {promotions.map((promotion) => {
                        const state = scheduleState(promotion);

                        return (
                            <article
                                key={promotion.id}
                                className="group overflow-hidden rounded-2xl border border-silver-200 bg-white transition hover:border-silver-300 hover:shadow-[0_16px_40px_-24px_rgba(7,26,43,0.3)]"
                            >
                                <div className="relative aspect-[16/6] overflow-hidden bg-navy">
                                    <img
                                        src={promotion.image_url}
                                        alt={promotion.title}
                                        className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.03]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent" />
                                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                                        <span
                                            className={clsx(
                                                'rounded-full px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.05em]',
                                                state.tone,
                                            )}
                                        >
                                            {state.label}
                                        </span>
                                        {promotion.is_featured && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.05em] text-amber-700">
                                                <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                                                Banner utama
                                            </span>
                                        )}
                                    </div>
                                    {promotion.discount_label && (
                                        <span className="absolute bottom-3 right-3 rounded-full bg-aqua px-3 py-1 text-[8px] font-extrabold uppercase tracking-[0.08em] text-navy">
                                            {promotion.discount_label}
                                        </span>
                                    )}
                                </div>

                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            {promotion.badge && (
                                                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-aqua-dark">
                                                    {promotion.badge}
                                                </p>
                                            )}
                                            <h2 className="mt-1 truncate font-display text-xl text-navy">
                                                {promotion.title}
                                            </h2>
                                            {promotion.subtitle && (
                                                <p className="mt-0.5 truncate text-[10px] text-silver-500">
                                                    {promotion.subtitle}
                                                </p>
                                            )}
                                        </div>
                                        <span className="shrink-0 rounded-full bg-silver-50 px-2.5 py-1 text-[8px] font-bold text-silver-500">
                                            Urutan {promotion.sort_order}
                                        </span>
                                    </div>

                                    {promotion.description && (
                                        <p className="mt-3 line-clamp-2 text-[10px] leading-relaxed text-silver-500">
                                            {promotion.description}
                                        </p>
                                    )}

                                    <div className="mt-4 flex items-center gap-1.5 text-[9px] text-silver-500">
                                        <CalendarDays className="h-3 w-3 shrink-0 text-aqua-dark" />
                                        {promotion.starts_at || promotion.ends_at ? (
                                            <span>
                                                {promotion.starts_at ? formatDate(promotion.starts_at) : 'Sekarang'}
                                                {' — '}
                                                {promotion.ends_at ? formatDate(promotion.ends_at) : 'Tanpa batas'}
                                            </span>
                                        ) : (
                                            <span>Tanpa jadwal khusus</span>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-silver-100 pt-4">
                                        <span className="truncate text-[9px] text-silver-400">
                                            CTA: {promotion.cta_label ?? 'Lihat koleksi'} → {promotion.cta_url ?? '/shop'}
                                        </span>
                                        <div className="flex shrink-0 gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(promotion)}
                                                className="grid h-8 w-8 place-items-center rounded-full text-silver-500 transition hover:bg-navy hover:text-white"
                                                aria-label={`Edit ${promotion.title}`}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setDeleteError(null);
                                                    setDeletingPromotion(promotion);
                                                }}
                                                className="grid h-8 w-8 place-items-center rounded-full text-silver-500 transition hover:bg-rose-50 hover:text-rose-600"
                                                aria-label={`Hapus ${promotion.title}`}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <PromotionFormModal
                open={formOpen}
                promotion={editingPromotion}
                onClose={() => setFormOpen(false)}
                onSaved={() => {
                    setFormOpen(false);
                    setReloadKey((key) => key + 1);
                }}
            />

            <Modal
                open={deletingPromotion !== null}
                onClose={() => setDeletingPromotion(null)}
                title="Hapus promosi?"
                description={deletingPromotion?.title}
                size="sm"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setDeletingPromotion(null)} disabled={deleting}>
                            Batal
                        </Button>
                        <Button variant="danger" loading={deleting} onClick={deletePromotion}>
                            Hapus promosi
                        </Button>
                    </div>
                }
            >
                <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <p className="text-xs leading-relaxed text-rose-700">
                        Promosi dan gambarnya akan dihapus permanen. Jika promosi ini sedang tampil di beranda,
                        area tersebut akan memakai konten pengganti.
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
