import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowUpRight,
    ChevronRight,
    ClipboardList,
    ExternalLink,
    HelpCircle,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Sparkles,
    Tag,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { initials } from '@/lib/format';
import { Logo } from '@/components/ui/Logo';
import { clsx } from 'clsx';

const navItems = [
    { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
    { to: '/admin/produk', label: 'Produk & stok', icon: Package, end: false },
    { to: '/admin/pesanan', label: 'Pesanan', icon: ClipboardList, end: false },
    { to: '/admin/promosi', label: 'Promosi', icon: Tag, end: false },
    { to: '/admin/faq', label: 'FAQ', icon: HelpCircle, end: false },
];

const pageTitles: Record<string, string> = {
    '/admin': 'Ringkasan',
    '/admin/produk': 'Produk & stok',
    '/admin/pesanan': 'Pesanan',
    '/admin/promosi': 'Promosi',
    '/admin/faq': 'FAQ',
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        toast.success('Anda telah keluar.');
        navigate('/');
    };

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-20 shrink-0 items-center border-b border-white/10 px-6">
                <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3">
                    <Logo light compact asLink={false} />
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-6">
                <p className="px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white/25">Kontrol toko</p>
                <nav className="mt-3 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                clsx(
                                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition',
                                    isActive
                                        ? 'bg-aqua text-navy'
                                        : 'text-white/55 hover:bg-white/5 hover:text-white',
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon
                                        className={clsx('h-4 w-4', isActive ? 'text-navy' : 'text-white/35')}
                                    />
                                    {item.label}
                                    {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5" />}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <Sparkles className="h-4 w-4 text-aqua" />
                    <p className="mt-2 text-[11px] font-semibold text-white">Silver standard</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-white/35">
                        Jaga detail produk, stok, dan pengalaman pelanggan tetap konsisten.
                    </p>
                </div>

                <Link
                    to="/"
                    className="mt-6 flex items-center justify-between rounded-xl border border-white/10 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/45 transition hover:border-white/20 hover:text-white"
                >
                    Lihat toko
                    <ExternalLink className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className="shrink-0 border-t border-white/10 p-4">
                <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-aqua text-[10px] font-bold text-navy">
                        {initials(user?.name ?? 'Admin')}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-bold text-white">{user?.name}</p>
                        <p className="truncate text-[9px] text-white/35">{user?.email}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/35 transition hover:bg-white/10 hover:text-white"
                        aria-label="Keluar"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export function AdminLayout() {
    const { user } = useAuth();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const title =
        pageTitles[location.pathname] ??
        (location.pathname.startsWith('/admin/pesanan') ? 'Detail pesanan' : 'Admin Silver Shop');

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        document.body.style.overflow = menuOpen ? 'hidden' : '';

        return () => {
            document.body.style.overflow = '';
        };
    }, [menuOpen]);

    return (
        <div className="min-h-screen bg-mist">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-950 lg:block">
                <SidebarContent />
            </aside>

            {menuOpen && (
                <div className="fixed inset-0 z-[90] lg:hidden">
                    <button
                        type="button"
                        className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Tutup menu admin"
                    />
                    <aside className="absolute inset-y-0 left-0 w-72 bg-navy-950 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(false)}
                            className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full text-white/50 hover:bg-white/10 hover:text-white"
                            aria-label="Tutup menu"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        <SidebarContent onNavigate={() => setMenuOpen(false)} />
                    </aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-silver-200/80 bg-mist/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            className="grid h-9 w-9 place-items-center rounded-full border border-silver-200 bg-white text-navy lg:hidden"
                            aria-label="Buka menu admin"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-silver-400">
                                Silver Shop Admin
                            </p>
                            <p className="text-xs font-bold text-navy">{title}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            to="/"
                            className="hidden items-center gap-1.5 rounded-full border border-silver-300 bg-white px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-silver-600 transition hover:border-navy hover:text-navy sm:inline-flex"
                        >
                            Lihat toko
                            <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        <span className="hidden h-6 w-px bg-silver-200 sm:block" />
                        <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                                {initials(user?.name ?? 'Admin')}
                            </span>
                            <div className="hidden text-right sm:block">
                                <p className="max-w-32 truncate text-[10px] font-bold text-navy">{user?.name}</p>
                                <p className="text-[9px] font-semibold uppercase tracking-[0.06em] text-silver-400">
                                    Administrator
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
