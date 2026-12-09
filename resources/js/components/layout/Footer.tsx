import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { SplashWater } from '@/components/ui/SplashWater';
import { STORE } from '@/lib/constants';

const shopLinks = [
    { label: 'Semua koleksi', href: '/shop' },
    { label: 'Klasik', href: '/shop?category=klasik' },
    { label: 'Kronograf', href: '/shop?category=kronograf' },
    { label: 'Sport & Diver', href: '/shop?category=sport' },
];

const helpLinks = [
    { label: 'Pertanyaan umum', href: '/faq' },
    { label: 'Panduan pengiriman', href: '/faq#Pengiriman' },
    { label: 'Garansi & retur', href: '/faq#Garansi%20%26%20Retur' },
    { label: 'Status pesanan', href: '/akun/pesanan' },
];

export function Footer() {
    return (
        <footer className="relative overflow-hidden bg-navy text-white">
            <SplashWater className="inset-0 opacity-40" intensity="soft" />
            <div className="absolute inset-0 bg-grain opacity-[0.12]" />
            <div className="container-page relative py-16 md:py-20">
                <div className="grid gap-12 lg:grid-cols-[1.35fr_0.7fr_0.8fr_1fr]">
                    <div>
                        <Logo light />
                        <p className="mt-6 max-w-sm text-sm leading-7 text-white/55">
                            Kurasi jam tangan untuk setiap momen. Kami percaya waktu terbaik adalah waktu yang
                            dijalani dengan karakter.
                        </p>
                        <div className="mt-7 flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-aqua">
                            <ShieldCheck className="h-4 w-4" />
                            Autentik · Bergaransi · Terkurasi
                        </div>
                    </div>

                    <div>
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Jelajahi</h3>
                        <ul className="mt-5 space-y-3">
                            {shopLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        to={link.href}
                                        className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition hover:text-white"
                                    >
                                        {link.label}
                                        <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Bantuan</h3>
                        <ul className="mt-5 space-y-3">
                            {helpLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        to={link.href}
                                        className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition hover:text-white"
                                    >
                                        {link.label}
                                        <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Hubungi</h3>
                        <ul className="mt-5 space-y-4 text-sm text-white/65">
                            <li className="flex gap-3">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />
                                <span>{STORE.address}</span>
                            </li>
                            <li>
                                <a href={`mailto:${STORE.email}`} className="flex gap-3 transition hover:text-white">
                                    <Mail className="h-4 w-4 shrink-0 text-aqua" />
                                    {STORE.email}
                                </a>
                            </li>
                            <li>
                                <a href={`tel:${STORE.phone.replace(/\s/g, '')}`} className="flex gap-3 transition hover:text-white">
                                    <Phone className="h-4 w-4 shrink-0 text-aqua" />
                                    {STORE.phone}
                                </a>
                            </li>
                            <li className="flex gap-3">
                                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />
                                <span>Senin–Sabtu, 09.00–18.00 WIB</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-6 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35 md:flex-row md:items-center md:justify-between">
                    <p>© {new Date().getFullYear()} Silver Shop. Seluruh hak cipta dilindungi.</p>
                    <div className="flex flex-wrap items-center gap-4">
                        <span>Transfer Bank</span>
                        <span className="h-1 w-1 rounded-full bg-aqua/60" />
                        <span>QRIS</span>
                        <span className="h-1 w-1 rounded-full bg-aqua/60" />
                        <span>Bayar di Tempat</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
