import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

export function Breadcrumbs({ items, light = false }: { items: BreadcrumbItem[]; light?: boolean }) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                <li>
                    <Link
                        to="/"
                        className={light ? 'text-white/45 transition hover:text-white' : 'text-silver-500 transition hover:text-navy'}
                    >
                        Beranda
                    </Link>
                </li>
                {items.map((item, index) => (
                    <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
                        <ChevronRight className={`h-3 w-3 ${light ? 'text-white/25' : 'text-silver-400'}`} />
                        {item.href ? (
                            <Link
                                to={item.href}
                                className={
                                    light
                                        ? 'text-white/45 transition hover:text-white'
                                        : 'text-silver-500 transition hover:text-navy'
                                }
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <span className={light ? 'text-white/80' : 'text-navy'} aria-current="page">
                                {item.label}
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
