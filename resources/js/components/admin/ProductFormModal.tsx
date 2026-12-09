import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Category, Product } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Select, Textarea, fieldClass } from '@/components/ui/Form';
import { clsx } from 'clsx';

interface ProductFormState {
    name: string;
    brand: string;
    sku: string;
    category_id: string;
    tagline: string;
    description: string;
    price: string;
    compare_at_price: string;
    stock: string;
    is_featured: boolean;
    is_active: boolean;
}

interface SpecRow {
    key: string;
    value: string;
}

const emptyForm: ProductFormState = {
    name: '',
    brand: '',
    sku: '',
    category_id: '',
    tagline: '',
    description: '',
    price: '',
    compare_at_price: '',
    stock: '0',
    is_featured: false,
    is_active: true,
};

export function ProductFormModal({
    open,
    product,
    categories,
    onClose,
    onSaved,
}: {
    open: boolean;
    product: Product | null;
    categories: Category[];
    onClose: () => void;
    onSaved: () => void;
}) {
    const [form, setForm] = useState<ProductFormState>(emptyForm);
    const [specs, setSpecs] = useState<SpecRow[]>([{ key: '', value: '' }]);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;

        if (product) {
            setForm({
                name: product.name,
                brand: product.brand,
                sku: product.sku,
                category_id: product.category?.id ? String(product.category.id) : '',
                tagline: product.tagline ?? '',
                description: product.description,
                price: String(product.price),
                compare_at_price: product.compare_at_price ? String(product.compare_at_price) : '',
                stock: String(product.stock),
                is_featured: product.is_featured,
                is_active: product.is_active,
            });
            const rows = Object.entries(product.specs ?? {}).map(([key, value]) => ({ key, value }));
            setSpecs(rows.length > 0 ? rows : [{ key: '', value: '' }]);
            setImagePreview(product.image_url);
        } else {
            setForm(emptyForm);
            setSpecs([
                { key: 'Gerakan', value: '' },
                { key: 'Material', value: '' },
                { key: 'Diameter', value: '' },
            ]);
            setImagePreview(null);
        }

        setImageFile(null);
        setErrors({});
        setGeneralError(null);
    }, [open, product]);

    useEffect(() => {
        if (!imageFile) {
            if (!product) setImagePreview(null);
            return;
        }

        const url = URL.createObjectURL(imageFile);
        setImagePreview(url);

        return () => URL.revokeObjectURL(url);
    }, [imageFile, product]);

    const update = (field: keyof ProductFormState, value: string | boolean) => {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => {
            if (!current[field]) return current;
            const next = { ...current };
            delete next[field];
            return next;
        });
    };

    const updateSpec = (index: number, field: keyof SpecRow, value: string) => {
        setSpecs((current) =>
            current.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row)),
        );
    };

    const errorFor = (field: string) => errors[field]?.[0] ?? null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setGeneralError(null);

        const specPayload = Object.fromEntries(
            specs
                .map((row) => [row.key.trim(), row.value.trim()] as const)
                .filter(([key, value]) => key !== '' && value !== ''),
        );

        const data = new FormData();
        data.set('name', form.name);
        data.set('brand', form.brand);
        data.set('sku', form.sku);
        data.set('category_id', form.category_id);
        data.set('tagline', form.tagline);
        data.set('description', form.description);
        data.set('price', form.price);
        data.set('compare_at_price', form.compare_at_price);
        data.set('stock', form.stock);
        data.set('is_featured', form.is_featured ? '1' : '0');
        data.set('is_active', form.is_active ? '1' : '0');
        data.set('specs', JSON.stringify(specPayload));
        if (imageFile) data.set('image', imageFile);

        try {
            if (product) {
                await api.post(`/admin/products/${product.id}`, data);
            } else {
                await api.post('/admin/products', data);
            }

            toast.success(product ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan');
            onSaved();
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors);
                setGeneralError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setGeneralError(err.message);
            } else {
                setGeneralError('Produk tidak berhasil disimpan.');
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={product ? 'Edit produk' : 'Tambah produk'}
            description={
                product
                    ? 'Perbarui informasi produk, harga, stok, atau foto utama.'
                    : 'Lengkapi detail produk baru untuk koleksi Silver Shop.'
            }
            size="xl"
            footer={
                <div className="flex items-center justify-between gap-3">
                    <p className="hidden text-[9px] text-silver-500 sm:block">
                        Field bertanda * wajib diisi.
                    </p>
                    <div className="ml-auto flex gap-2">
                        <Button variant="ghost" onClick={onClose} disabled={saving}>
                            Batal
                        </Button>
                        <Button type="submit" form="product-form" loading={saving} disabled={saving}>
                            {product ? 'Simpan perubahan' : 'Tambahkan produk'}
                        </Button>
                    </div>
                </div>
            }
        >
            <form id="product-form" onSubmit={handleSubmit} noValidate className="space-y-6">
                {generalError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        <p className="text-xs leading-relaxed text-rose-700">{generalError}</p>
                    </div>
                )}

                <div className="grid gap-5 lg:grid-cols-[200px_minmax(0,1fr)]">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-navy">Foto produk</p>
                        <label className="group mt-2 block cursor-pointer overflow-hidden rounded-xl border border-dashed border-silver-300 bg-silver-50">
                            <div className="aspect-[4/5]">
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Pratinjau produk"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center gap-2 text-silver-400">
                                        <ImagePlus className="h-7 w-7" />
                                        <span className="text-[9px] font-bold uppercase tracking-[0.08em]">
                                            Pilih foto
                                        </span>
                                    </div>
                                )}
                            </div>
                            <span className="flex items-center justify-center gap-1.5 border-t border-silver-200 bg-white py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-navy">
                                <ImagePlus className="h-3 w-3" />
                                {imagePreview ? 'Ganti foto' : 'Unggah foto'}
                            </span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                            />
                        </label>
                        <p className="mt-2 text-[9px] leading-relaxed text-silver-500">
                            JPG, PNG, atau WEBP. Maksimal 4 MB. Rasio 4:5 disarankan.
                        </p>
                        {errorFor('image') && <p className="mt-1 text-[10px] text-rose-600">{errorFor('image')}</p>}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Nama produk" htmlFor="product-name" required error={errorFor('name')} className="sm:col-span-2">
                            <Input
                                id="product-name"
                                required
                                value={form.name}
                                onChange={(event) => update('name', event.target.value)}
                                className={fieldClass(errorFor('name'))}
                            />
                        </FormField>
                        <FormField label="Brand" htmlFor="product-brand" required error={errorFor('brand')}>
                            <Input
                                id="product-brand"
                                required
                                value={form.brand}
                                onChange={(event) => update('brand', event.target.value)}
                                className={fieldClass(errorFor('brand'))}
                            />
                        </FormField>
                        <FormField label="SKU" htmlFor="product-sku" required error={errorFor('sku')}>
                            <Input
                                id="product-sku"
                                required
                                value={form.sku}
                                onChange={(event) => update('sku', event.target.value)}
                                className={fieldClass(errorFor('sku'))}
                            />
                        </FormField>
                        <FormField label="Kategori" htmlFor="product-category" error={errorFor('category_id')}>
                            <Select
                                id="product-category"
                                value={form.category_id}
                                onChange={(event) => update('category_id', event.target.value)}
                                className={fieldClass(errorFor('category_id'))}
                            >
                                <option value="">Tanpa kategori</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </Select>
                        </FormField>
                        <FormField label="Tagline" htmlFor="product-tagline" error={errorFor('tagline')}>
                            <Input
                                id="product-tagline"
                                maxLength={180}
                                value={form.tagline}
                                onChange={(event) => update('tagline', event.target.value)}
                                className={fieldClass(errorFor('tagline'))}
                            />
                        </FormField>
                        <FormField
                            label="Deskripsi"
                            htmlFor="product-description"
                            required
                            error={errorFor('description')}
                            className="sm:col-span-2"
                        >
                            <Textarea
                                id="product-description"
                                required
                                rows={5}
                                maxLength={5000}
                                value={form.description}
                                onChange={(event) => update('description', event.target.value)}
                                className={fieldClass(errorFor('description'))}
                            />
                        </FormField>
                    </div>
                </div>

                <div className="border-t border-silver-200 pt-6">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-navy">Harga & stok</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <FormField label="Harga (Rp)" htmlFor="product-price" required error={errorFor('price')}>
                            <Input
                                id="product-price"
                                type="number"
                                min={0}
                                step={1000}
                                required
                                value={form.price}
                                onChange={(event) => update('price', event.target.value)}
                                className={fieldClass(errorFor('price'))}
                            />
                        </FormField>
                        <FormField
                            label="Harga sebelum diskon"
                            htmlFor="product-compare-price"
                            error={errorFor('compare_at_price')}
                            hint="Opsional, harus lebih tinggi dari harga."
                        >
                            <Input
                                id="product-compare-price"
                                type="number"
                                min={0}
                                step={1000}
                                value={form.compare_at_price}
                                onChange={(event) => update('compare_at_price', event.target.value)}
                                className={fieldClass(errorFor('compare_at_price'))}
                            />
                        </FormField>
                        <FormField label="Stok" htmlFor="product-stock" required error={errorFor('stock')}>
                            <Input
                                id="product-stock"
                                type="number"
                                min={0}
                                required
                                value={form.stock}
                                onChange={(event) => update('stock', event.target.value)}
                                className={fieldClass(errorFor('stock'))}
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
                            <span className="text-[10px] font-semibold text-silver-600">Tampilkan di toko</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2.5">
                            <input
                                type="checkbox"
                                checked={form.is_featured}
                                onChange={(event) => update('is_featured', event.target.checked)}
                                className="h-4 w-4 rounded border-silver-300 text-navy accent-navy"
                            />
                            <span className="text-[10px] font-semibold text-silver-600">Tandai sebagai unggulan</span>
                        </label>
                    </div>
                </div>

                <div className="border-t border-silver-200 pt-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-navy">Spesifikasi</h3>
                            <p className="mt-1 text-[9px] text-silver-500">Maksimal 12 baris spesifikasi.</p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={specs.length >= 12}
                            onClick={() => setSpecs((current) => [...current, { key: '', value: '' }])}
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Tambah
                        </Button>
                    </div>
                    <div className="mt-3 space-y-2">
                        {specs.map((row, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <Input
                                    placeholder="Label"
                                    value={row.key}
                                    onChange={(event) => updateSpec(index, 'key', event.target.value)}
                                    className="w-2/5 py-2.5 text-xs"
                                    aria-label={`Label spesifikasi ${index + 1}`}
                                />
                                <Input
                                    placeholder="Nilai"
                                    value={row.value}
                                    onChange={(event) => updateSpec(index, 'value', event.target.value)}
                                    className="flex-1 py-2.5 text-xs"
                                    aria-label={`Nilai spesifikasi ${index + 1}`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setSpecs((current) => current.filter((_, rowIndex) => rowIndex !== index))}
                                    className={clsx(
                                        'grid h-9 w-9 shrink-0 place-items-center rounded-full text-silver-400 transition hover:bg-rose-50 hover:text-rose-600',
                                    )}
                                    aria-label={`Hapus baris ${index + 1}`}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    {errorFor('specs') && <p className="mt-2 text-[10px] text-rose-600">{errorFor('specs')}</p>}
                </div>
            </form>
        </Modal>
    );
}
