import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem, Product } from '@/types';

const CART_KEY = 'silver_shop_cart_v1';

interface CartContextValue {
    items: CartItem[];
    count: number;
    subtotal: number;
    addItem: (product: Product, quantity?: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    removeItem: (productId: number) => void;
    clearCart: () => void;
    isInCart: (productId: number) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartItem[] {
    try {
        const raw = localStorage.getItem(CART_KEY);
        if (!raw) return [];

        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed.filter(
            (item): item is CartItem =>
                typeof item?.product_id === 'number' &&
                typeof item?.name === 'string' &&
                typeof item?.quantity === 'number' &&
                item.quantity > 0,
        );
    } catch {
        return [];
    }
}

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>(readCart);

    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
    }, [items]);

    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key === CART_KEY) {
                setItems(readCart());
            }
        };

        window.addEventListener('storage', handleStorage);

        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const addItem = useCallback((product: Product, quantity = 1) => {
        setItems((current) => {
            const existing = current.find((item) => item.product_id === product.id);
            const stock = Math.max(0, product.stock);

            if (existing) {
                return current.map((item) =>
                    item.product_id === product.id
                        ? { ...item, stock, quantity: Math.min(stock, item.quantity + quantity) }
                        : item,
                );
            }

            if (stock < 1) return current;

            return [
                ...current,
                {
                    product_id: product.id,
                    slug: product.slug,
                    name: product.name,
                    brand: product.brand,
                    image_url: product.image_url,
                    price: product.price,
                    stock,
                    quantity: Math.min(stock, quantity),
                },
            ];
        });
    }, []);

    const updateQuantity = useCallback((productId: number, quantity: number) => {
        setItems((current) =>
            current
                .map((item) =>
                    item.product_id === productId
                        ? { ...item, quantity: Math.max(0, Math.min(item.stock, quantity)) }
                        : item,
                )
                .filter((item) => item.quantity > 0),
        );
    }, []);

    const removeItem = useCallback((productId: number) => {
        setItems((current) => current.filter((item) => item.product_id !== productId));
    }, []);

    const clearCart = useCallback(() => setItems([]), []);

    const count = useMemo(
        () => items.reduce((total, item) => total + item.quantity, 0),
        [items],
    );

    const subtotal = useMemo(
        () => items.reduce((total, item) => total + item.price * item.quantity, 0),
        [items],
    );

    const isInCart = useCallback(
        (productId: number) => items.some((item) => item.product_id === productId),
        [items],
    );

    const value = useMemo(
        () => ({
            items,
            count,
            subtotal,
            addItem,
            updateQuantity,
            removeItem,
            clearCart,
            isInCart,
        }),
        [items, count, subtotal, addItem, updateQuantity, removeItem, clearCart, isInCart],
    );

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error('useCart harus digunakan di dalam CartProvider.');
    }

    return context;
}
