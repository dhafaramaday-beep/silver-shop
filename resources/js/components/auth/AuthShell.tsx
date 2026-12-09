import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Quote, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { SplashWater } from '@/components/ui/SplashWater';

export function AuthShell({
    eyebrow,
    title,
    description,
    image,
    quote,
    children,
}: {
    eyebrow: string;
    title: string;
    description: string;
    image: string;
    quote: string;
    children: ReactNode;
}) {
    return (
        <div className="flex min-h-screen items-stretch bg-shell p-3 sm:p-5 lg:p-6">
            <div className="mx-auto grid w-full max-w-[1480px] overflow-hidden rounded-[1.75rem] border border-silver-200 bg-white shadow-luxe lg:grid-cols-[1.05fr_0.95fr] lg:rounded-[2rem]">
                <div className="relative flex flex-col px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12 xl:px-20">
                    <div className="flex items-center justify-between gap-4">
                        <Logo />
                        <Link
                            to="/"
                            className="hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-silver-500 transition hover:text-navy sm:inline-flex"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke toko
                        </Link>
                    </div>

                    <div className="my-auto w-full max-w-md py-12 lg:mx-auto lg:py-10">
                        <span className="eyebrow text-aqua-dark">{eyebrow}</span>
                        <h1 className="mt-4 font-display text-[2.9rem] leading-[0.98] tracking-[-0.02em] text-navy sm:text-5xl">
                            {title}
                        </h1>
                        <p className="mt-4 text-sm leading-7 text-silver-600">{description}</p>
                        <div className="mt-8">{children}</div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-silver-200 pt-5 text-[9px] font-semibold uppercase tracking-[0.1em] text-silver-400">
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5 text-aqua-dark" />
                            Data Anda dilindungi
                        </span>
                        <span>Silver Shop · {new Date().getFullYear()}</span>
                    </div>
                </div>

                <div className="relative hidden min-h-[640px] overflow-hidden bg-navy lg:block">
                    <img src={image} alt="Koleksi jam Silver Shop" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-navy/20" />
                    <div className="absolute inset-0 bg-gradient-to-r from-navy/50 via-transparent to-transparent" />
                    <SplashWater className="inset-0 opacity-60" intensity="soft" />
                    <div className="absolute inset-0 bg-grain opacity-[0.08]" />

                    <div className="absolute inset-x-8 top-8 flex items-center justify-between text-white">
                        <span className="rounded-full border border-white/20 bg-navy/25 px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] backdrop-blur-md">
                            Private access
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                            Est. 2026
                        </span>
                    </div>

                    <div className="absolute inset-x-8 bottom-8 text-white xl:inset-x-12 xl:bottom-12">
                        <Quote className="h-8 w-8 text-aqua/60" />
                        <p className="mt-4 max-w-md font-display text-3xl leading-[1.15] xl:text-4xl">
                            “{quote}”
                        </p>
                        <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-5">
                            <span className="h-px w-8 bg-aqua" />
                            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/45">
                                Silver Shop · Fine watches
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
