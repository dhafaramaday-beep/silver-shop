import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { useCart } from '@/context/CartContext';
import { formatIDR } from '@/lib/format';
import type { Product } from '@/types';
import { Badge } from '@/components/ui/Badge';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
    const { addItem, isInCart } = useCart();
    const alreadyInCart = isInCart(product.id);

    const handleAdd = () => {
        if (!product.in_stock) return;

        addItem(product, 1);
        toast.success('Ditambahkan ke keranjang', {
            description: product.name,
        });
    };

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-silver-200/80 bg-white transition duration-500 hover:-translate-y-1 hover:border-silver-300 hover:shadow-card">
            <Link
                to={`/produk/${product.slug}`}
                className="relative block overflow-hidden bg-silver-100"
                aria-label={`Lihat ${product.name}`}
            >
                <div className="aspect-[4/5] overflow-hidden">
                    <img
                        src={product.image_url}
                        alt={product.name}
                        loading={priority ? 'eager' : 'lazy'}
                        className={clsx(
                            'h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]',
                            !product.in_stock && 'opacity-65 grayscale-[35%]',
                        )}
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

                <div className="absolute left-3 top-3 flex flex-col items-start gap-2">
                    {product.discount_percentage > 0 && product.in_stock && (
                        <Badge tone="navy" className="bg-navy/90 backdrop-blur">
                            −{product.discount_percentage}%
                        </Badge>
                    )}
                    {product.is_featured && product.in_stock && (
                        <Badge tone="outline" className="bg-white/85 text-navy">
                            Unggulan
                        </Badge>
                    )}
                    {!product.in_stock && <Badge tone="danger">Habis</Badge>}
                </div>

                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <span className="rounded-full bg-navy/75 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                        Lihat detail
                    </span>
                    <button
                        type="button"
                        onClick={(event) => {
                            event.preventDefault();
                            handleAdd();
                        }}
                        disabled={!product.in_stock}
                        aria-label={`Tambah ${product.name} ke keranjang`}
                        className={clsx(
                            'grid h-10 w-10 place-items-center rounded-full border shadow-lg transition duration-300',
                            alreadyInCart
                                ? 'border-aqua bg-aqua text-navy'
                                : 'border-white/20 bg-white text-navy hover:bg-aqua',
                            !product.in_stock && 'pointer-events-none opacity-40',
                        )}
                    >
                        {alreadyInCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                    </button>
                </div>
            </Link>

            <div className="flex flex-1 flex-col p-4 md:p-5">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-silver-500">
                        {product.brand}
                    </p>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-silver-400">
                        {product.category?.name ?? 'Koleksi'}
                    </span>
                </div>

                <Link to={`/produk/${product.slug}`} className="mt-1.5">
                    <h3 className="font-display text-[1.35rem] font-semibold leading-[1.08] text-navy transition group-hover:text-navy-700 sm:text-[1.5rem]">
                        {product.name}
                    </h3>
                </Link>

                {product.tagline && (
                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-silver-600">{product.tagline}</p>
                )}

                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <div>
                        <p className="text-sm font-extrabold tracking-tight text-navy">{formatIDR(product.price)}</p>
                        {product.compare_at_price && (
                            <p className="mt-0.5 text-[10px] text-silver-400 line-through">
                                {formatIDR(product.compare_at_price)}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 pb-0.5">
                        <span
                            className={clsx(
                                'h-1.5 w-1.5 rounded-full',
                                product.stock > 5
                                    ? 'bg-emerald-500'
                                    : product.stock > 0
                                      ? 'bg-amber-500'
                                      : 'bg-rose-400',
                            )}
                        />
                        <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-silver-500">
                            {product.stock > 5 ? 'Tersedia' : product.stock > 0 ? `Sisa ${product.stock}` : 'Habis'}
                        </span>
                    </div>
                </div>
            </div>
        </article>
    );
}
