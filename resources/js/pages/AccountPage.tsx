import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
    AlertCircle,
    ArrowRight,
    BadgeCheck,
    Check,
    ClipboardList,
    Mail,
    MapPin,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ApiError } from '@/lib/api';
import { formatDate, initials } from '@/lib/format';
import { AccountLayout } from '@/components/account/AccountLayout';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Textarea, fieldClass } from '@/components/ui/Form';

interface ProfileForm {
    name: string;
    phone: string;
    address: string;
    city: string;
    province: string;
    postal_code: string;
}

export function AccountPage() {
    usePageTitle('Akun saya');
    const { user, updateProfile } = useAuth();
    const [form, setForm] = useState<ProfileForm>({
        name: user?.name ?? '',
        phone: user?.phone ?? '',
        address: user?.address ?? '',
        city: user?.city ?? '',
        province: user?.province ?? '',
        postal_code: user?.postal_code ?? '',
    });
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        setForm({
            name: user.name ?? '',
            phone: user.phone ?? '',
            address: user.address ?? '',
            city: user.city ?? '',
            province: user.province ?? '',
            postal_code: user.postal_code ?? '',
        });
    }, [user]);

    if (!user) return null;

    const update = (field: keyof ProfileForm, value: string) => {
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
            await updateProfile({
                name: form.name,
                phone: form.phone.trim() || null,
                address: form.address.trim() || null,
                city: form.city.trim() || null,
                province: form.province.trim() || null,
                postal_code: form.postal_code.trim() || null,
            });
            toast.success('Profil berhasil diperbarui');
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors);
                setGeneralError(err.firstError() ?? err.message);
            } else if (err instanceof Error) {
                setGeneralError(err.message);
            } else {
                setGeneralError('Profil tidak berhasil disimpan.');
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <AccountLayout
            eyebrow="Akun Silver Shop"
            title="Profil saya"
            description="Perbarui data kontak dan alamat agar checkout dan pengiriman berjalan lebih cepat."
            actions={
                <Link
                    to="/akun/pesanan"
                    className="inline-flex items-center gap-2 rounded-full border border-silver-300 bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-navy transition hover:border-navy"
                >
                    <ClipboardList className="h-3.5 w-3.5" />
                    Riwayat transaksi
                </Link>
            }
        >
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
                <form onSubmit={handleSubmit} noValidate className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                    <div className="flex items-center gap-3 border-b border-silver-200 px-5 py-5 sm:px-6">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-aqua-soft text-aqua-dark">
                            <UserRound className="h-4 w-4" />
                        </span>
                        <div>
                            <h2 className="font-display text-2xl text-navy">Informasi akun</h2>
                            <p className="mt-0.5 text-[11px] text-silver-500">Data ini digunakan untuk kebutuhan pesanan Anda.</p>
                        </div>
                    </div>

                    <div className="space-y-6 p-5 sm:p-6">
                        {generalError && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                                <p className="text-xs leading-relaxed text-rose-700">{generalError}</p>
                            </div>
                        )}

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField label="Nama lengkap" htmlFor="account-name" required error={errorFor('name')}>
                                <Input
                                    id="account-name"
                                    autoComplete="name"
                                    required
                                    value={form.name}
                                    onChange={(event) => update('name', event.target.value)}
                                    className={fieldClass(errorFor('name'))}
                                />
                            </FormField>
                            <FormField
                                label="Email"
                                htmlFor="account-email"
                                hint="Email tidak dapat diubah. Hubungi kami jika perlu diperbarui."
                            >
                                <Input
                                    id="account-email"
                                    type="email"
                                    value={user.email}
                                    readOnly
                                    disabled
                                    className="bg-silver-50"
                                />
                            </FormField>
                            <FormField label="Nomor telepon" htmlFor="account-phone" error={errorFor('phone')}>
                                <Input
                                    id="account-phone"
                                    type="tel"
                                    autoComplete="tel"
                                    placeholder="08xxxxxxxxxx"
                                    maxLength={25}
                                    value={form.phone}
                                    onChange={(event) => update('phone', event.target.value)}
                                    className={fieldClass(errorFor('phone'))}
                                />
                            </FormField>
                        </div>

                        <div className="border-t border-silver-200 pt-6">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-aqua-dark" />
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-navy">
                                    Alamat pengiriman utama
                                </h3>
                            </div>
                            <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                <FormField
                                    label="Alamat lengkap"
                                    htmlFor="account-address"
                                    error={errorFor('address')}
                                    className="sm:col-span-2"
                                >
                                    <Textarea
                                        id="account-address"
                                        autoComplete="street-address"
                                        rows={3}
                                        maxLength={500}
                                        placeholder="Jalan, nomor, gedung, atau patokan"
                                        value={form.address}
                                        onChange={(event) => update('address', event.target.value)}
                                        className={fieldClass(errorFor('address'))}
                                    />
                                </FormField>
                                <FormField label="Kota / kabupaten" htmlFor="account-city" error={errorFor('city')}>
                                    <Input
                                        id="account-city"
                                        autoComplete="address-level2"
                                        value={form.city}
                                        onChange={(event) => update('city', event.target.value)}
                                        className={fieldClass(errorFor('city'))}
                                    />
                                </FormField>
                                <FormField label="Provinsi" htmlFor="account-province" error={errorFor('province')}>
                                    <Input
                                        id="account-province"
                                        autoComplete="address-level1"
                                        value={form.province}
                                        onChange={(event) => update('province', event.target.value)}
                                        className={fieldClass(errorFor('province'))}
                                    />
                                </FormField>
                                <FormField label="Kode pos" htmlFor="account-postal" error={errorFor('postal_code')}>
                                    <Input
                                        id="account-postal"
                                        inputMode="numeric"
                                        autoComplete="postal-code"
                                        maxLength={10}
                                        placeholder="12345"
                                        value={form.postal_code}
                                        onChange={(event) => update('postal_code', event.target.value)}
                                        className={fieldClass(errorFor('postal_code'), 'sm:max-w-[10rem]')}
                                    />
                                </FormField>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-silver-200 bg-silver-50/60 px-5 py-4 sm:px-6">
                        <p className="hidden text-[10px] text-silver-500 sm:block">
                            Perubahan akan digunakan pada checkout berikutnya.
                        </p>
                        <Button type="submit" loading={saving} disabled={saving} className="w-full sm:w-auto">
                            Simpan perubahan
                            <Check className="h-4 w-4" />
                        </Button>
                    </div>
                </form>

                <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl border border-silver-200 bg-white">
                        <div className="bg-navy p-5 text-white">
                            <div className="flex items-center gap-3">
                                <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-sm font-bold">
                                    {initials(user.name)}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold">{user.name}</p>
                                    <p className="mt-0.5 truncate text-[10px] text-white/50">{user.email}</p>
                                </div>
                            </div>
                            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-aqua/25 bg-aqua/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-aqua">
                                <BadgeCheck className="h-3 w-3" />
                                {user.role === 'admin' ? 'Administrator' : 'Member aktif'}
                            </span>
                        </div>
                        <dl className="space-y-3 p-5 text-[11px]">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-silver-500">Bergabung</dt>
                                <dd className="font-semibold text-navy">{formatDate(user.created_at)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-silver-500">Status</dt>
                                <dd className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Aktif
                                </dd>
                            </div>
                        </dl>
                        {user.role === 'admin' && (
                            <Link
                                to="/admin"
                                className="flex items-center justify-between border-t border-silver-200 px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.08em] text-aqua-dark transition hover:bg-aqua-soft/40"
                            >
                                Buka dashboard admin
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        )}
                    </div>

                    <div className="rounded-2xl border border-silver-200 bg-white p-5">
                        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                            <ShieldCheck className="h-3.5 w-3.5 text-aqua-dark" />
                            Privasi Anda
                        </p>
                        <p className="mt-2 text-[11px] leading-relaxed text-silver-500">
                            Data profil hanya digunakan untuk memproses pesanan dan tidak dibagikan tanpa izin.
                        </p>
                        <Link
                            to="/faq"
                            className="mt-3 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-navy underline decoration-aqua underline-offset-4"
                        >
                            Pelajari kebijakan
                        </Link>
                    </div>

                    <div className="rounded-2xl border border-silver-200 bg-silver-50/60 p-5">
                        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy">
                            <Mail className="h-3.5 w-3.5 text-aqua-dark" />
                            Butuh bantuan?
                        </p>
                        <p className="mt-2 text-[11px] leading-relaxed text-silver-500">
                            Untuk perubahan email atau bantuan akun, hubungi tim kami.
                        </p>
                        <a
                            href="mailto:halo@silvershop.id"
                            className="mt-3 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-navy underline decoration-aqua underline-offset-4"
                        >
                            halo@silvershop.id
                        </a>
                    </div>
                </div>
            </div>
        </AccountLayout>
    );
}
