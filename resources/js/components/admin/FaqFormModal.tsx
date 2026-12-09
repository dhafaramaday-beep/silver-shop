import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import type { Faq } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Textarea, fieldClass } from '@/components/ui/Form';

interface FaqFormState {
    category: string;
    question: string;
    answer: string;
    sort_order: string;
    is_active: boolean;
}

const emptyForm: FaqFormState = {
    category: '',
    question: '',
    answer: '',
    sort_order: '0',
    is_active: true,
};

export function FaqFormModal({
    open,
    faq,
    categories,
    onClose,
    onSaved,
}: {
    open: boolean;
    faq: Faq | null;
    categories: string[];
    onClose: () => void;
    onSaved: () => void;
}) {
    const [form, setForm] = useState<FaqFormState>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;

        if (faq) {
            setForm({
                category: faq.category,
                question: faq.question,
                answer: faq.answer,
                sort_order: String(faq.sort_order),
                is_active: faq.is_active,
            });
        } else {
            setForm(emptyForm);
        }

        setErrors({});
        setGeneralError(null);
    }, [open, faq]);

    const update = (field: keyof FaqFormState, value: string | boolean) => {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => {
            if (!current[field]) return current;
            const next = { ...current };
            delete next[field];
            return next;
        });
    };

    const errorFor = (field: string) => errors[field]?.[0] ?? null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setGeneralError(null);

        try {
            const payload = {
                category: form.category.trim(),
                question: form.question.trim(),
                answer: form.answer.trim(),
                sort_order: form.sort_order || '0',
                is_active: form.is_active ? '1' : '0',
            };

            if (faq) {
                await api.post(`/admin/faqs/${faq.id}`, payload);
            } else {
                await api.post('/admin/faqs', payload);
            }

            toast.success(faq ? 'FAQ berhasil diperbarui' : 'FAQ berhasil ditambahkan');
            onSaved();
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors);
                setGeneralError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setGeneralError(err.message);
            } else {
                setGeneralError('FAQ tidak berhasil disimpan.');
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={faq ? 'Edit FAQ' : 'Tambah FAQ'}
            description="Pertanyaan yang jelas membantu pelanggan menemukan jawaban lebih cepat."
            size="lg"
            footer={
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={onClose} disabled={saving}>
                        Batal
                    </Button>
                    <Button type="submit" form="faq-form" loading={saving} disabled={saving}>
                        {faq ? 'Simpan perubahan' : 'Tambahkan FAQ'}
                    </Button>
                </div>
            }
        >
            <form id="faq-form" onSubmit={handleSubmit} noValidate className="space-y-5">
                {generalError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        <p className="text-xs leading-relaxed text-rose-700">{generalError}</p>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                    <FormField
                        label="Kategori"
                        htmlFor="faq-category"
                        required
                        error={errorFor('category')}
                        hint="Pilih kategori yang sudah ada atau ketik kategori baru."
                    >
                        <Input
                            id="faq-category"
                            required
                            maxLength={80}
                            list="faq-category-options"
                            value={form.category}
                            onChange={(event) => update('category', event.target.value)}
                            className={fieldClass(errorFor('category'))}
                        />
                        <datalist id="faq-category-options">
                            {categories.map((category) => (
                                <option key={category} value={category} />
                            ))}
                        </datalist>
                    </FormField>
                    <FormField label="Urutan" htmlFor="faq-sort" error={errorFor('sort_order')}>
                        <Input
                            id="faq-sort"
                            type="number"
                            min={0}
                            max={999}
                            value={form.sort_order}
                            onChange={(event) => update('sort_order', event.target.value)}
                            className={fieldClass(errorFor('sort_order'))}
                        />
                    </FormField>
                </div>

                <FormField label="Pertanyaan" htmlFor="faq-question" required error={errorFor('question')}>
                    <Input
                        id="faq-question"
                        required
                        maxLength={255}
                        value={form.question}
                        onChange={(event) => update('question', event.target.value)}
                        className={fieldClass(errorFor('question'))}
                    />
                </FormField>

                <FormField label="Jawaban" htmlFor="faq-answer" required error={errorFor('answer')}>
                    <Textarea
                        id="faq-answer"
                        required
                        rows={7}
                        maxLength={5000}
                        value={form.answer}
                        onChange={(event) => update('answer', event.target.value)}
                        className={fieldClass(errorFor('answer'))}
                    />
                </FormField>

                <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={(event) => update('is_active', event.target.checked)}
                        className="h-4 w-4 rounded border-silver-300 text-navy accent-navy"
                    />
                    <span className="text-[10px] font-semibold text-silver-600">Tampilkan di halaman FAQ</span>
                </label>
            </form>
        </Modal>
    );
}
