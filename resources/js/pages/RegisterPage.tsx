import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ApiError } from '@/lib/api';
import { authQuery, destinationFor } from '@/lib/auth';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { FormField, Input, fieldClass } from '@/components/ui/Form';

interface RegisterForm {
    name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
}

export function RegisterPage() {
    usePageTitle('Buat akun');
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const next = searchParams.get('next');
    const { user, loading: authLoading, register } = useAuth();
    const [form, setForm] = useState<RegisterForm>({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!authLoading && user) {
        return <Navigate to={destinationFor(user, next)} replace />;
    }

    const update = (field: keyof RegisterForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => {
            if (!current[field]) return current;
            const nextErrors = { ...current };
            delete nextErrors[field];
            return nextErrors;
        });
    };

    const errorFor = (field: string) => errors[field]?.[0] ?? null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});
        setGeneralError(null);

        try {
            const createdUser = await register({
                name: form.name,
                email: form.email,
                phone: form.phone.trim() || undefined,
                password: form.password,
                password_confirmation: form.password_confirmation,
            });
            toast.success('Akun berhasil dibuat');
            navigate(destinationFor(createdUser, next), { replace: true });
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors);
                if (!err.firstError()) setGeneralError(err.message);
            } else if (err instanceof Error) {
                setGeneralError(err.message);
            } else {
                setGeneralError('Akun tidak berhasil dibuat. Silakan coba lagi.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthShell
            eyebrow="Mulai perjalanan Anda"
            title="Buat akun Silver Shop."
            description="Simpan profil pengiriman, selesaikan checkout lebih cepat, dan pantau seluruh pesanan Anda dalam satu tempat."
            image="/images/products/watch-09.jpg"
            quote="Waktu baru dimulai dari pilihan yang tepat."
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {generalError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        <p className="text-xs leading-relaxed text-rose-700">{generalError}</p>
                    </div>
                )}

                <FormField label="Nama lengkap" htmlFor="name" required error={errorFor('name')}>
                    <Input
                        id="name"
                        autoComplete="name"
                        required
                        autoFocus
                        placeholder="Nama sesuai identitas"
                        value={form.name}
                        onChange={(event) => update('name', event.target.value)}
                        className={fieldClass(errorFor('name'))}
                    />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Email" htmlFor="email" required error={errorFor('email')}>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            required
                            placeholder="nama@email.com"
                            value={form.email}
                            onChange={(event) => update('email', event.target.value)}
                            className={fieldClass(errorFor('email'))}
                        />
                    </FormField>
                    <FormField label="Nomor telepon" htmlFor="phone" error={errorFor('phone')} hint="Opsional">
                        <Input
                            id="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="08xxxxxxxxxx"
                            value={form.phone}
                            onChange={(event) => update('phone', event.target.value)}
                            className={fieldClass(errorFor('phone'))}
                        />
                    </FormField>
                </div>

                <FormField
                    label="Kata sandi"
                    htmlFor="password"
                    required
                    error={errorFor('password')}
                    hint="Minimal 8 karakter."
                >
                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            required
                            minLength={8}
                            placeholder="Buat kata sandi"
                            value={form.password}
                            onChange={(event) => update('password', event.target.value)}
                            className={fieldClass(errorFor('password'), 'pr-12')}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((visible) => !visible)}
                            className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-silver-400 transition hover:bg-silver-100 hover:text-navy"
                            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </FormField>

                <FormField
                    label="Konfirmasi kata sandi"
                    htmlFor="password_confirmation"
                    required
                    error={errorFor('password_confirmation')}
                >
                    <Input
                        id="password_confirmation"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        placeholder="Ulangi kata sandi"
                        value={form.password_confirmation}
                        onChange={(event) => update('password_confirmation', event.target.value)}
                        className={fieldClass(errorFor('password_confirmation'))}
                    />
                </FormField>

                <Button type="submit" size="lg" className="mt-2 w-full" loading={submitting} disabled={submitting}>
                    Buat akun
                    <ArrowRight className="h-4 w-4" />
                </Button>

                <p className="text-center text-[10px] leading-relaxed text-silver-500">
                    Dengan membuat akun, Anda menyetujui kebijakan Silver Shop. Data Anda tidak dibagikan tanpa izin.
                </p>

                <p className="text-center text-xs text-silver-600">
                    Sudah punya akun?{' '}
                    <Link
                        to={`/masuk${authQuery(next)}`}
                        className="font-bold text-navy underline decoration-aqua underline-offset-4 transition hover:text-aqua-dark"
                    >
                        Masuk
                    </Link>
                </p>
            </form>
        </AuthShell>
    );
}
