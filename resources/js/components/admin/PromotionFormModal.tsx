import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Promotion } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Textarea, fieldClass } from '@/components/ui/Form';

interface PromotionFormState {
    title: string;
    subtitle: string;
    description: string;
    badge: string;
    discount_label: string;
    cta_label: string;
    cta_url: string;
    starts_at: string;
    ends_at: string;
    sort_order: string;
    is_featured: boolean;
    is_active: boolean;
}

const emptyForm: PromotionFormState = {
    title: '',
    subtitle: '',
    description: '',
    badge: '',
    discount_label: '',
    cta_label: 'Lihat koleksi',
    cta_url: '/shop',
    starts_at: '',
    ends_at: '',
    sort_order: '0',
    is_featured: false,
    is_active: true,
};

const isoToLocalInput = (iso: string | null) => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return offsetDate.toISOString().slice(0, 16);
};

export function PromotionFormModal({
    open,
    promotion,
    onClose,
    onSaved,
}: {
    open: boolean;
    promotion: Promotion | null;
    onClose: () => void;
    onSaved: () => void;
}) {
    const [form, setForm] = useState<PromotionFormState>(emptyForm);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;

        if (promotion) {
            setForm({
                title: promotion.title,
                subtitle: promotion.subtitle ?? '',
                description: promotion.description ?? '',
                badge: promotion.badge ?? '',
                discount_label: promotion.discount_label ?? '',
                cta_label: promotion.cta_label ?? 'Lihat koleksi',
                cta_url: promotion.cta_url ?? '/shop',
                starts_at: isoToLocalInput(promotion.starts_at),
                ends_at: isoToLocalInput(promotion.ends_at),
                sort_order: String(promotion.sort_order),
                is_featured: promotion.is_featured,
                is_active: promotion.is_active,
            });
            setImagePreview(promotion.image_url);
        } else {
            setForm(emptyForm);
            setImagePreview(null);
        }

        setImageFile(null);
        setRemoveImage(false);
        setErrors({});
        setGeneralError(null);
    }, [open, promotion]);

    useEffect(() => {
        if (!imageFile) return;

        const url = URL.createObjectURL(imageFile);
        setImagePreview(url);

        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    const update = (field: keyof PromotionFormState, value: string | boolean) => {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => {
            if (!current[field]) return current;
            const next = { ...current };
            delete next[field];
            return next;
        });
    };

    const selectImage = (file: File | null) => {
        setImageFile(file);
        if (file) setRemoveImage(false);
    };

    const errorFor = (field: string) => errors[field]?.[0] ?? null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setGeneralError(null);

        if (form.starts_at && form.ends_at && form.ends_at < form.starts_at) {
            setErrors({ ends_at: ['Waktu berakhir harus setelah waktu mulai.'] });
            setSaving(false);
            return;
        }

        const data = new FormData();
        data.set('title', form.title);
        data.set('subtitle', form.subtitle);
        data.set('description', form.description);
        data.set('badge', form.badge);
        data.set('discount_label', form.discount_label);
        data.set('cta_label', form.cta_label.trim() || 'Lihat koleksi');
        data.set('cta_url', form.cta_url.trim() || '/shop');
        data.set('starts_at', form.starts_at);
        data.set('ends_at', form.ends_at);
        data.set('sort_order', form.sort_order || '0');
        data.set('is_featured', form.is_featured ? '1' : '0');
        data.set('is_active', form.is_active ? '1' : '0');
        if (imageFile) data.set('image', imageFile);
        if (removeImage) data.set('remove_image', '1');

        try {
            if (promotion) {
                await api.post(`/admin/promotions/${promotion.id}`, data);
            } else {
                await api.post('/admin/promotions', data);
            }

            toast.success(promotion ? 'Promosi berhasil diperbarui' : 'Promosi berhasil ditambahkan');
            onSaved();
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors);
                setGeneralError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setGeneralError(err.message);
            } else {
                setGeneralError('Promosi tidak berhasil disimpan.');
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={promotion ? 'Edit promosi' : 'Tambah promosi'}
            description="Atur banner, label diskon, jadwal tayang, dan tautan promosi."
            size="xl"
            footer={
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={onClose} disabled={saving}>
                        Batal
                    </Button>
                    <Button type="submit" form="promotion-form" loading={saving} disabled={saving}>
                        {promotion ? 'Simpan perubahan' : 'Tambahkan promosi'}
                    </Button>
                </div>
            }
        >
            <form id="promotion-form" onSubmit={handleSubmit} noValidate className="space-y-6">
                {generalError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        <p className="text-xs leading-relaxed text-rose-700">{generalError}</p>
                    </div>
                )}

                <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-navy">Gambar promosi</p>
                        <label className="group mt-2 block cursor-pointer overflow-hidden rounded-xl border border-dashed border-silver-300 bg-silver-50">
                            <div className="relative aspect-[16/10]">
                                {imagePreview ? (
                                    <>
                                        <img
                                            src={imagePreview}
                                            alt="Pratinjau promosi"
                                            className="h-full w-full object-cover"
                                        />
                                        {imagePreview && (
                                            <button
                                                type="button"
                                                onClick={(event) => {
                                                    event.preventDefault();
                                                    setImageFile(null);
                                                    setImagePreview(null);
                                                    setRemoveImage(promotion !== null);
                                                }}
                                                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-rose-600 shadow"
                                                aria-label="Hapus gambar"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center gap-2 text-silver-400">
                                        <ImagePlus className="h-7 w-7" />
                                        <span className="text-[9px] font-bold uppercase tracking-[0.08em]">
                                            Pilih gambar
                                        </span>
                                    </div>
                                )}
                            </div>
                            <span className="flex items-center justify-center gap-1.5 border-t border-silver-200 bg-white py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-navy">
                                <ImagePlus className="h-3 w-3" />
                                Unggah gambar
                            </span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(event) => selectImage(event.target.files?.[0] ?? null)}
                            />
                        </label>
                        <p className="mt-2 text-[9px] leading-relaxed text-silver-500">
                            JPG, PNG, atau WEBP. Maksimal 4 MB. Rasio landscape disarankan.
                        </p>
                        {errorFor('image') && <p className="mt-1 text-[10px] text-rose-600">{errorFor('image')}</p>}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="Judul" htmlFor="promotion-title" required error={errorFor('title')} className="sm:col-span-2">
                            <Input
                                id="promotion-title"
                                required
                                maxLength={160}
                                value={form.title}
                                onChange={(event) => update('title', event.target.value)}
                                className={fieldClass(errorFor('title'))}
                            />
                        </FormField>
                        <FormField label="Subjudul" htmlFor="promotion-subtitle" error={errorFor('subtitle')}>
                            <Input
                                id="promotion-subtitle"
                                maxLength={160}
                                value={form.subtitle}
                                onChange={(event) => update('subtitle', event.target.value)}
                                className={fieldClass(errorFor('subtitle'))}
                            />
                        </FormField>
                        <FormField label="Badge" htmlFor="promotion-badge" error={errorFor('badge')} hint="Contoh: Edisi Terbatas">
                            <Input
                                id="promotion-badge"
                                maxLength={60}
                                value={form.badge}
                                onChange={(event) => update('badge', event.target.value)}
                                className={fieldClass(errorFor('badge'))}
                            />
                        </FormField>
                        <FormField
                            label="Deskripsi"
                            htmlFor="promotion-description"
                            error={errorFor('description')}
                            className="sm:col-span-2"
                        >
                            <Textarea
                                id="promotion-description"
                                rows={3}
                                maxLength={2000}
                                value={form.description}
                                onChange={(event) => update('description', event.target.value)}
                                className={fieldClass(errorFor('description'))}
                            />
                        </FormField>
                        <FormField label="Label diskon" htmlFor="promotion-discount" error={errorFor('discount_label')} hint="Contoh: Hingga 25%">
                            <Input
                                id="promotion-discount"
                                maxLength={80}
                                value={form.discount_label}
                                onChange={(event) => update('discount_label', event.target.value)}
                                className={fieldClass(errorFor('discount_label'))}
                            />
                        </FormField>
                        <FormField label="Urutan tampil" htmlFor="promotion-sort" error={errorFor('sort_order')}>
                            <Input
                                id="promotion-sort"
                                type="number"
                                min={0}
                                max={999}
                                value={form.sort_order}
                                onChange={(event) => update('sort_order', event.target.value)}
                                className={fieldClass(errorFor('sort_order'))}
                            />
                        </FormField>
                        <FormField label="Label tombol" htmlFor="promotion-cta" error={errorFor('cta_label')}>
                            <Input
                                id="promotion-cta"
                                maxLength={60}
                                value={form.cta_label}
                                onChange={(event) => update('cta_label', event.target.value)}
                                className={fieldClass(errorFor('cta_label'))}
                            />
                        </FormField>
                        <FormField label="Tautan tombol" htmlFor="promotion-url" error={errorFor('cta_url')}>
                            <Input
                                id="promotion-url"
                                maxLength={255}
                                value={form.cta_url}
                                onChange={(event) => update('cta_url', event.target.value)}
                                className={fieldClass(errorFor('cta_url'))}
                            />
                        </FormField>
                    </div>
                </div>

                <div className="border-t border-silver-200 pt-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="Mulai tayang" htmlFor="promotion-starts" error={errorFor('starts_at')}>
                            <Input
                                id="promotion-starts"
                                type="datetime-local"
                                value={form.starts_at}
                                onChange={(event) => update('starts_at', event.target.value)}
                                className={fieldClass(errorFor('starts_at'))}
                            />
                        </FormField>
                        <FormField label="Berakhir" htmlFor="promotion-ends" error={errorFor('ends_at')}>
                            <Input
                                id="promotion-ends"
                                type="datetime-local"
                                value={form.ends_at}
                                onChange={(event) => update('ends_at', event.target.value)}
                                className={fieldClass(errorFor('ends_at'))}
                            />
                        </FormField>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-5">
                        <label className="flex cursor-pointer items-center gap-2.5">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(event) => update('is_active', event.target.checked)}
                                className="h-4 w-4 rounded border-silver-300 text-navy accent-navy"
                            />
                            <span className="text-[10px] font-semibold text-silver-600">Aktifkan promosi</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2.5">
                            <input
                                type="checkbox"
                                checked={form.is_featured}
                                onChange={(event) => update('is_featured', event.target.checked)}
                                className="h-4 w-4 rounded border-silver-300 text-navy accent-navy"
                            />
                            <span className="text-[10px] font-semibold text-silver-600">Jadikan banner utama</span>
                        </label>
                    </div>
                    <p className="mt-2 text-[9px] leading-relaxed text-silver-500">
                        Banner utama akan dipakai sebagai hero di halaman beranda. Hanya satu promosi aktif yang
                        sebaiknya ditandai sebagai banner utama.
                    </p>
                </div>
            </form>
        </Modal>
    );
}
