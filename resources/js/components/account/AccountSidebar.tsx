import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    ClipboardList,
    Headphones,
    LayoutDashboard,
    LogOut,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { initials } from '@/lib/format';
import { clsx } from 'clsx';

const links = [
    { to: '/akun', label: 'Profil saya', icon: UserRound, end: true },
    { to: '/akun/pesanan', label: 'Riwayat transaksi', icon: ClipboardList, end: false },
];

export function AccountSidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        toast.success('Anda telah keluar.');
        navigate('/');
    };

    return (
        <aside className="min-w-0">
            <div className="lg:sticky lg:top-24">
                <div className="hidden rounded-2xl border border-silver-200 bg-white p-5 lg:block">
                    <div className="flex items-center gap-3 border-b border-silver-200 pb-4">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                            {initials(user?.name ?? 'SS')}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-navy">{user?.name}</p>
                            <p className="truncate text-[10px] text-silver-500">{user?.email}</p>
                        </div>
                    </div>
                    <nav className="mt-4 space-y-1">
                        {links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                className={({ isActive }) =>
                                    clsx(
                                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition',
                                        isActive
                                            ? 'bg-navy text-white'
                                            : 'text-silver-600 hover:bg-silver-100 hover:text-navy',
                                    )
                                }
                            >
                                <link.icon className="h-4 w-4" />
                                {link.label}
                            </NavLink>
                        ))}
                        {user?.role === 'admin' && (
                            <Link
                                to="/admin"
                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-aqua-dark transition hover:bg-aqua-soft"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard admin
                            </Link>
                        )}
                    </nav>
                </div>

                <nav className="flex gap-2 overflow-x-auto rounded-xl border border-silver-200 bg-white p-2 scrollbar-none lg:hidden">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.end}
                            className={({ isActive }) =>
                                clsx(
                                    'inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-[0.06em] transition',
                                    isActive ? 'bg-navy text-white' : 'text-silver-600 hover:bg-silver-50',
                                )
                            }
                        >
                            <link.icon className="h-3.5 w-3.5" />
                            {link.label}
                        </NavLink>
                    ))}
                    {user?.role === 'admin' && (
                        <Link
                            to="/admin"
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-[0.06em] text-aqua-dark"
                        >
                            <LayoutDashboard className="h-3.5 w-3.5" />
                            Admin
                        </Link>
                    )}
                </nav>

                <div className="mt-4 hidden rounded-2xl border border-silver-200 bg-silver-50/70 p-5 lg:block">
                    <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-aqua-dark">
                        <Headphones className="h-3.5 w-3.5" />
                        Butuh bantuan?
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-silver-500">
                        Tim Silver Shop siap membantu kebutuhan akun dan pesanan Anda.
                    </p>
                    <Link
                        to="/faq"
                        className="mt-3 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-navy underline decoration-aqua underline-offset-4"
                    >
                        Pusat bantuan
                    </Link>
                </div>

                <div className="mt-4 hidden items-center justify-between gap-2 border-t border-silver-200 px-1 pt-4 lg:flex">
                    <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-silver-400">
                        <ShieldCheck className="h-3.5 w-3.5 text-aqua-dark" />
                        Akun aktif
                    </span>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-silver-500 transition hover:text-rose-600"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Keluar
                    </button>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-silver-200 bg-white px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-rose-600 lg:hidden"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    Keluar dari akun
                </button>
            </div>
        </aside>
    );
}
