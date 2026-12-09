import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { usePageTitle } from '@/hooks/usePageTitle';
import { buttonStyles } from '@/components/ui/Button';
import { SplashWater } from '@/components/ui/SplashWater';

export function NotFoundPage() {
    usePageTitle('Halaman tidak ditemukan');

    return (
        <div className="container-page py-14 md:py-24">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-silver-200 bg-navy px-6 py-20 text-center text-white sm:rounded-[2rem] sm:px-10 md:py-28">
                <SplashWater className="inset-0 opacity-60" intensity="soft" />
                <div className="absolute inset-0 bg-grain opacity-[0.08]" />
                <div className="relative mx-auto max-w-lg">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/5 text-aqua">
                        <Compass className="h-5 w-5" />
                    </span>
                    <p className="mt-8 font-display text-[7rem] leading-none text-white/10 sm:text-[9rem]">404</p>
                    <h1 className="-mt-8 font-display text-4xl leading-[1.02] sm:text-5xl">
                        Waktu ini tidak <span className="italic">ditemukan.</span>
                    </h1>
                    <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-white/55">
                        Halaman yang Anda cari mungkin telah berpindah atau tidak lagi tersedia. Mari kembali ke
                        koleksi kami.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link to="/" className={buttonStyles({ variant: 'light', size: 'lg' })}>
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke beranda
                        </Link>
                        <Link
                            to="/shop"
                            className={buttonStyles({
                                variant: 'ghost',
                                size: 'lg',
                                className: 'border-white/15 text-white hover:bg-white/10',
                            })}
                        >
                            Lihat koleksi
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
