import { clsx } from 'clsx';

export function SplashWater({ className, intensity = 'normal' }: { className?: string; intensity?: 'normal' | 'soft' }) {
    return (
        <div
            aria-hidden="true"
            className={clsx('pointer-events-none absolute overflow-hidden', className)}
        >
            <div
                className={clsx(
                    'absolute left-[12%] top-[18%] h-[26rem] w-[26rem] rounded-full border border-aqua/20 animate-ripple',
                    intensity === 'soft' && 'opacity-50',
                )}
            />
            <div
                className={clsx(
                    'absolute left-[12%] top-[18%] h-[26rem] w-[26rem] rounded-full border border-aqua/15 animate-ripple-delayed',
                    intensity === 'soft' && 'opacity-40',
                )}
            />
            <div className="absolute -right-20 top-1/4 h-72 w-72 rounded-full bg-aqua/10 blur-[90px]" />
            <svg
                viewBox="0 0 600 600"
                fill="none"
                className="absolute -right-10 bottom-[-10%] h-[85%] w-[85%] opacity-40"
            >
                <path
                    d="M92 462c59-68 91-121 91-183 0-45-22-91-55-119M512 84c-69 38-102 92-105 157-2 46 17 85 49 122M161 513c36-20 65-19 98 0 35 20 67 21 102 0 34-20 67-20 101 1"
                    stroke="url(#splash-line)"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                />
                <path
                    d="M204 538c28-15 52-14 79 0 29 15 55 15 84 0 28-15 53-15 81 0M238 563c21-10 40-9 62 1 21 10 41 10 64 0"
                    stroke="url(#splash-line)"
                    strokeWidth="1"
                    strokeLinecap="round"
                    opacity="0.6"
                />
                <defs>
                    <linearGradient id="splash-line" x1="100" y1="500" x2="530" y2="110" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#63d9e1" stopOpacity="0" />
                        <stop offset="0.45" stopColor="#63d9e1" stopOpacity="0.8" />
                        <stop offset="1" stopColor="#b5f1f4" stopOpacity="0" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute left-[32%] top-[16%] h-2 w-2 rounded-full bg-aqua/60 blur-[1px]" />
            <div className="absolute left-[38%] top-[9%] h-1.5 w-1.5 rounded-full bg-aqua/40" />
            <div className="absolute left-[24%] top-[10%] h-1 w-1 rounded-full bg-white/40" />
        </div>
    );
}
