import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { AccountSidebar } from '@/components/account/AccountSidebar';

export function AccountLayout({
    eyebrow,
    title,
    description,
    actions,
    children,
}: {
    eyebrow?: string;
    title: ReactNode;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div>
            <section className="relative overflow-hidden border-b border-silver-200 bg-shell">
                <div className="pointer-events-none absolute -right-24 -top-44 h-[24rem] w-[24rem] rounded-full border border-aqua/15" />
                <div className="container-page relative py-7 md:py-10">
                    <Breadcrumbs items={[{ label: 'Akun saya', href: '/akun' }, { label: typeof title === 'string' ? title : 'Detail' }]} />
                    <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            {eyebrow && <span className="eyebrow text-aqua-dark">{eyebrow}</span>}
                            <h1 className="mt-3 font-display text-4xl leading-none tracking-[-0.02em] text-navy sm:text-5xl">
                                {title}
                            </h1>
                            {description && (
                                <p className="mt-3 max-w-xl text-xs leading-6 text-silver-600 sm:text-sm">
                                    {description}
                                </p>
                            )}
                        </div>
                        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                    </div>
                </div>
            </section>

            <section className="container-page py-8 md:py-10">
                <div className="grid gap-7 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[245px_minmax(0,1fr)]">
                    <AccountSidebar />
                    <main className="min-w-0">{children}</main>
                </div>
            </section>
        </div>
    );
}
