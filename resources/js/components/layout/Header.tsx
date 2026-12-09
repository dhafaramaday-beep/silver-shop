import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    ChevronDown,
    ClipboardList,
    LayoutDashboard,
    LogOut,
    Menu,
    Search,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    UserRound,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { NAV_LINKS } from '@/lib/constants';
import { initials } from '@/lib/format';
import { Logo } from '@/components/ui/Logo';

function navClass(active: boolean) {
    return clsx(
        'relative py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition',
        active ? 'text-navy' : 'text-silver-600 hover:text-navy',
    );
}

export function Header() {
    const { user, loading, logout } = useAuth();
    const { count } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [scrolled, setScrolled] = useState(false);
    const accountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMenuOpen(false);
        setAccountOpen(false);
    }, [location.pathname, location.search]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        const handleClickOutside = (event: MouseEvent) => {
            if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
                setAccountOpen(false);
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        document.addEventListener('click', handleClickOutside);

        return () => {
            document.removeEventListener('click', handleClickOutside);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = menuOpen ? 'hidden' : '';

        return () => {
            document.body.style.overflow = '';
        };
    }, [menuOpen]);

    const isShopActive = location.pathname.startsWith('/shop') || location.pathname.startsWith('/produk');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        const term = search.trim();
        navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop');
        setMenuOpen(false);
    };

    const handleLogout = async () => {
        await logout();
        toast.success('Anda telah keluar.');
        navigate('/');
    };

    return (
        <>
            <div className="bg-navy-950 px-4 py-2 text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-white/65 md:text-[10px]">
                <div className="container-page flex items-center justify-between gap-4">
                    <span className="hidden text-left md:inline">Autentik · Bergaransi · Dikemas dengan aman</span>
                    <span className="mx-auto flex items-center gap-2 md:mx-0">
                        <Sparkles className="h-3 w-3 text-aqua" />
                        Gratis pengiriman reguler untuk pembelian di atas Rp5 juta
                    </span>
                    <Link to="/faq" className="hidden text-right transition hover:text-aqua md:inline">
                        Bantuan
                    </Link>
                </div>
            </div>

            <header
                className={clsx(
                    'sticky top-0 z-50 border-b transition-all duration-300',
                    scrolled
                        ? 'border-silver-200/90 bg-shell/92 shadow-[0_8px_30px_-25px_rgba(7,26,43,0.5)] backdrop-blur-xl'
                        : 'border-transparent bg-shell/90 backdrop-blur-md',
                )}
            >
                <div className="container-page flex h-[4.5rem] items-center justify-between gap-5 lg:h-20">
                    <div className="flex items-center gap-8">
                        <div className="sm:hidden">
                            <Logo compact />
                        </div>
                        <div className="hidden sm:block">
                            <Logo />
                        </div>
                        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
                            {NAV_LINKS.map((link) => {
                                const active =
                                    link.href === '/'
                                        ? location.pathname === '/'
                                        : link.href === '/shop'
                                          ? isShopActive
                                          : location.pathname.startsWith(link.href);

                                return (
                                    <NavLink key={link.href} to={link.href} className={navClass(active)}>
                                        {link.label}
                                        {active && <span className="absolute -bottom-0.5 left-0 h-px w-full bg-navy" />}
                                    </NavLink>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <form onSubmit={submitSearch} className="hidden xl:block">
                            <label className="flex h-10 w-52 items-center gap-2 rounded-full border border-silver-300/80 bg-white/70 px-4 transition focus-within:border-aqua-dark focus-within:ring-4 focus-within:ring-aqua/10">
                                <Search className="h-3.5 w-3.5 text-silver-500" />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari jam tangan…"
                                    className="w-full bg-transparent text-xs text-navy outline-none placeholder:text-silver-500"
                                    aria-label="Cari produk"
                                />
                            </label>
                        </form>

                        <Link
                            to="/shop"
                            className="grid h-10 w-10 place-items-center rounded-full text-navy transition hover:bg-navy/5 xl:hidden"
                            aria-label="Cari produk"
                        >
                            <Search className="h-[18px] w-[18px]" />
                        </Link>

                        {!loading && !user && (
                            <Link
                                to="/masuk"
                                className="hidden h-10 items-center gap-2 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.12em] text-navy transition hover:bg-navy/5 sm:inline-flex"
                            >
                                <UserRound className="h-4 w-4" />
                                Masuk
                            </Link>
                        )}

                        {!loading && user && (
                            <div className="relative" ref={accountRef}>
                                <button
                                    type="button"
                                    onClick={() => setAccountOpen((open) => !open)}
                                    className="flex h-10 items-center gap-2 rounded-full pl-1 pr-2 text-navy transition hover:bg-navy/5 sm:pr-3"
                                    aria-expanded={accountOpen}
                                    aria-label="Menu akun"
                                >
                                    <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                                        {initials(user.name)}
                                    </span>
                                    <span className="hidden max-w-24 truncate text-[11px] font-semibold sm:block">
                                        {user.name.split(' ')[0]}
                                    </span>
                                    <ChevronDown className="hidden h-3 w-3 text-silver-500 sm:block" />
                                </button>

                                {accountOpen && (
                                    <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-silver-200 bg-white shadow-luxe">
                                        <div className="border-b border-silver-100 px-5 py-4">
                                            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-silver-500">
                                                Selamat datang
                                            </p>
                                            <p className="mt-1 truncate text-sm font-bold text-navy">{user.name}</p>
                                            <p className="mt-0.5 truncate text-[11px] text-silver-500">{user.email}</p>
                                        </div>
                                        <div className="p-2">
                                            <Link
                                                to="/akun"
                                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-navy transition hover:bg-silver-100"
                                            >
                                                <UserRound className="h-4 w-4 text-silver-500" />
                                                Akun saya
                                            </Link>
                                            <Link
                                                to="/akun/pesanan"
                                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-navy transition hover:bg-silver-100"
                                            >
                                                <ClipboardList className="h-4 w-4 text-silver-500" />
                                                Riwayat transaksi
                                            </Link>
                                            {user.role === 'admin' && (
                                                <Link
                                                    to="/admin"
                                                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-navy transition hover:bg-silver-100"
                                                >
                                                    <LayoutDashboard className="h-4 w-4 text-silver-500" />
                                                    Dashboard admin
                                                </Link>
                                            )}
                                            <div className="my-1 h-px bg-silver-100" />
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                                            >
                                                <LogOut className="h-4 w-4" />
                                                Keluar
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <Link
                            to="/keranjang"
                            className="relative grid h-10 w-10 place-items-center rounded-full border border-silver-300 bg-white text-navy transition hover:border-navy hover:bg-navy hover:text-white"
                            aria-label={`Keranjang, ${count} item`}
                        >
                            <ShoppingBag className="h-[17px] w-[17px]" />
                            {count > 0 && (
                                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-aqua px-1 text-[9px] font-extrabold text-navy ring-2 ring-shell">
                                    {count}
                                </span>
                            )}
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            className="grid h-10 w-10 place-items-center rounded-full text-navy transition hover:bg-navy/5 lg:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </header>

            {menuOpen && (
                <div className="fixed inset-0 z-[80] flex flex-col bg-shell lg:hidden">
                    <div className="flex h-[4.5rem] items-center justify-between border-b border-silver-200 px-5">
                        <Logo />
                        <button
                            type="button"
                            onClick={() => setMenuOpen(false)}
                            className="grid h-10 w-10 place-items-center rounded-full border border-silver-300 text-navy"
                            aria-label="Tutup menu"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto px-5 py-7">
                        <form onSubmit={submitSearch} className="mb-8">
                            <label className="flex h-12 items-center gap-3 rounded-xl border border-silver-300 bg-white px-4">
                                <Search className="h-4 w-4 text-silver-500" />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari jam tangan…"
                                    className="w-full bg-transparent text-sm outline-none"
                                    aria-label="Cari produk"
                                />
                            </label>
                        </form>

                        <nav className="flex flex-col">
                            {NAV_LINKS.map((link, index) => (
                                <Link
                                    key={link.href}
                                    to={link.href}
                                    className="flex items-center justify-between border-b border-silver-200 py-5 font-display text-3xl text-navy"
                                >
                                    {link.label}
                                    <span className="text-[10px] font-sans font-bold tracking-[0.2em] text-silver-400">
                                        0{index + 1}
                                    </span>
                                </Link>
                            ))}
                        </nav>

                        <div className="mt-8 space-y-3">
                            {user ? (
                                <>
                                    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-navy p-4 text-white">
                                        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-sm font-bold">
                                            {initials(user.name)}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">{user.name}</p>
                                            <p className="truncate text-[11px] text-white/50">{user.email}</p>
                                        </div>
                                    </div>
                                    <Link to="/akun" className="flex items-center gap-3 rounded-xl border border-silver-200 bg-white px-4 py-3.5 text-sm font-semibold">
                                        <UserRound className="h-4 w-4 text-silver-500" /> Akun saya
                                    </Link>
                                    <Link to="/akun/pesanan" className="flex items-center gap-3 rounded-xl border border-silver-200 bg-white px-4 py-3.5 text-sm font-semibold">
                                        <ClipboardList className="h-4 w-4 text-silver-500" /> Riwayat transaksi
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link to="/admin" className="flex items-center gap-3 rounded-xl border border-silver-200 bg-white px-4 py-3.5 text-sm font-semibold">
                                            <ShieldCheck className="h-4 w-4 text-silver-500" /> Dashboard admin
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-rose-600"
                                    >
                                        <LogOut className="h-4 w-4" /> Keluar
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/masuk"
                                        className="flex h-12 items-center justify-center rounded-full bg-navy text-xs font-bold uppercase tracking-[0.14em] text-white"
                                    >
                                        Masuk ke akun
                                    </Link>
                                    <Link
                                        to="/daftar"
                                        className="flex h-12 items-center justify-center rounded-full border border-navy/20 text-xs font-bold uppercase tracking-[0.14em] text-navy"
                                    >
                                        Buat akun baru
                                    </Link>
                                </>
                            )}
                        </div>

                        <p className="mt-8 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-silver-400">
                            Silver Shop · Fine Watches · Est. 2026
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
