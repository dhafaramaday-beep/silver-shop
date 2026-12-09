import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ApiError } from '@/lib/api';
import { authQuery, destinationFor } from '@/lib/auth';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { ClipboardList, ShieldCheck, Truck } from 'lucide-react';

export function LoginPage() {
    usePageTitle('Masuk');
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const next = searchParams.get('next');
    const { user, loading: authLoading, login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!authLoading && user) {
        return <Navigate to={destinationFor(user, next)} replace />;
    }

    const update = (field: 'email' | 'password', value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => {
            if (!current[field]) return current;
            const nextErrors = { ...current };
            delete nextErrors[field];
            return nextErrors;
        });
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});
        setGeneralError(null);

        try {
            const loggedIn = await login(form);
            toast.success('Selamat datang kembali');
            navigate(destinationFor(loggedIn, next), { replace: true });
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors);
                if (!err.firstError()) setGeneralError(err.message);
            } else if (err instanceof Error) {
                setGeneralError(err.message);
            } else {
                setGeneralError('Tidak dapat masuk saat ini. Silakan coba lagi.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthShell
            eyebrow="Selamat datang kembali"
            title="Masuk ke Silver Shop."
            description="Lanjutkan dari koleksi yang Anda pilih dan pantau setiap langkah pesanan dengan mudah."
            image="/images/hero-watch.jpg"
            quote="Koleksi terbaik tidak perlu terburu-buru. Ia menunggu momen yang tepat."
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {generalError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        <p className="text-xs leading-relaxed text-rose-700">{generalError}</p>
                    </div>
                )}

                <div className="space-y-2">
                    <label
                        htmlFor="email"
                        className="flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-navy"
                    >
                        Email <span className="text-aqua-dark">*</span>
                    </label>
                    <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-400" />
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            required
                            autoFocus
                            placeholder="nama@email.com"
                            value={form.email}
                            onChange={(event) => update('email', event.target.value)}
                            className={`w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-sm text-navy outline-none transition placeholder:text-silver-500 focus:ring-4 ${
                                errors.email
                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                    : 'border-silver-300 focus:border-aqua-dark focus:ring-aqua/15'
                            }`}
                        />
                    </div>
                    {errors.email && <p className="text-xs font-medium text-rose-600">{errors.email[0]}</p>}
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                        <label
                            htmlFor="password"
                            className="flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-navy"
                        >
                            Kata sandi <span className="text-aqua-dark">*</span>
                        </label>
                        <Link
                            to="/faq"
                            className="text-[10px] font-semibold text-silver-500 transition hover:text-navy"
                        >
                            Lupa kata sandi?
                        </Link>
                    </div>
                    <div className="relative">
                        <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-400" />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            required
                            placeholder="Masukkan kata sandi"
                            value={form.password}
                            onChange={(event) => update('password', event.target.value)}
                            className={`w-full rounded-xl border bg-white py-3.5 pl-11 pr-12 text-sm text-navy outline-none transition placeholder:text-silver-500 focus:ring-4 ${
                                errors.password
                                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                                    : 'border-silver-300 focus:border-aqua-dark focus:ring-aqua/15'
                            }`}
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
                    {errors.password && <p className="text-xs font-medium text-rose-600">{errors.password[0]}</p>}
                </div>

                <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={submitting}>
                    Masuk ke akun
                    <ArrowRight className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-silver-200" />
                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-silver-400">atau</span>
                    <span className="h-px flex-1 bg-silver-200" />
                </div>

                <p className="text-center text-xs text-silver-600">
                    Belum punya akun?{' '}
                    <Link
                        to={`/daftar${authQuery(next)}`}
                        className="font-bold text-navy underline decoration-aqua underline-offset-4 transition hover:text-aqua-dark"
                    >
                        Buat akun
                    </Link>
                </p>
            </form>

            <div className="mt-8 grid grid-cols-3 gap-2 border-t border-silver-200 pt-5">
                {[
                    { icon: ShieldCheck, label: 'Aman' },
                    { icon: Truck, label: 'Terlacak' },
                    { icon: ClipboardList, label: 'Terarsip' },
                ].map((item) => (
                    <div key={item.label} className="flex items-center justify-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-silver-500">
                        <item.icon className="h-3.5 w-3.5 text-aqua-dark" />
                        {item.label}
                    </div>
                ))}
            </div>
        </AuthShell>
    );
}
