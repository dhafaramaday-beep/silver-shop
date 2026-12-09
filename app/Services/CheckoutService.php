<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    public const FREE_SHIPPING_THRESHOLD = 5_000_000;

    public const SHIPPING_METHODS = [
        'reguler' => [
            'label' => 'Reguler',
            'description' => 'Estimasi 2–4 hari kerja',
            'cost' => 25_000,
        ],
        'express' => [
            'label' => 'Express',
            'description' => 'Estimasi 1–2 hari kerja',
            'cost' => 45_000,
        ],
        'sameday' => [
            'label' => 'Same Day',
            'description' => 'Tiba di hari yang sama (Jabodetabek)',
            'cost' => 75_000,
        ],
    ];

    public const PAYMENT_METHODS = [
        'bank_transfer' => [
            'label' => 'Transfer Bank',
            'description' => 'BCA, Mandiri, atau BNI',
        ],
        'qris' => [
            'label' => 'QRIS',
            'description' => 'Bayar dengan aplikasi e-wallet apa pun',
        ],
        'cod' => [
            'label' => 'Bayar di Tempat',
            'description' => 'Pembayaran saat pesanan diterima',
        ],
    ];

    public function shippingCost(int $subtotal, string $method): int
    {
        $cost = self::SHIPPING_METHODS[$method]['cost'] ?? 0;

        if ($method === 'reguler' && $subtotal >= self::FREE_SHIPPING_THRESHOLD) {
            return 0;
        }

        return $cost;
    }

    public function shippingOptions(int $subtotal): array
    {
        return collect(self::SHIPPING_METHODS)
            ->map(fn (array $method, string $key) => [
                'value' => $key,
                'label' => $method['label'],
                'description' => $method['description'],
                'cost' => $this->shippingCost($subtotal, $key),
                'original_cost' => $method['cost'],
                'is_free' => $this->shippingCost($subtotal, $key) === 0,
            ])
            ->values()
            ->all();
    }

    public function quote(array $items, string $shippingMethod = 'reguler'): array
    {
        $items = $this->normalizeItems($items);
        $products = Product::query()
            ->whereIn('id', array_keys($items))
            ->get()
            ->keyBy('id');

        $lines = [];
        $issues = [];
        $subtotal = 0;

        foreach ($items as $productId => $quantity) {
            $product = $products->get($productId);

            if (! $product || ! $product->is_active) {
                $issues[] = [
                    'type' => 'unavailable',
                    'product_id' => $productId,
                    'message' => 'Salah satu produk tidak lagi tersedia.',
                ];

                continue;
            }

            if ($quantity > $product->stock) {
                $issues[] = [
                    'type' => 'stock',
                    'product_id' => $productId,
                    'message' => $product->stock > 0
                        ? "Stok {$product->name} tersisa {$product->stock}."
                        : "{$product->name} sedang habis.",
                ];
            }

            $lineTotal = $product->price * $quantity;
            $subtotal += $lineTotal;

            $lines[] = [
                'product_id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'brand' => $product->brand,
                'image_url' => $product->image_url,
                'price' => $product->price,
                'quantity' => $quantity,
                'stock' => $product->stock,
                'line_total' => $lineTotal,
            ];
        }

        $shippingCost = $this->shippingCost($subtotal, $shippingMethod);

        return [
            'items' => $lines,
            'count' => array_sum($items),
            'subtotal' => $subtotal,
            'shipping_method' => $shippingMethod,
            'shipping_cost' => $shippingCost,
            'discount_amount' => 0,
            'total' => $subtotal + $shippingCost,
            'shipping_options' => $this->shippingOptions($subtotal),
            'issues' => $issues,
            'free_shipping_threshold' => self::FREE_SHIPPING_THRESHOLD,
            'shipping_remaining' => max(0, self::FREE_SHIPPING_THRESHOLD - $subtotal),
        ];
    }

    public function createOrder(User $user, array $payload): Order
    {
        return DB::transaction(function () use ($user, $payload) {
            $items = $this->normalizeItems($payload['items']);
            $products = Product::query()
                ->whereIn('id', array_keys($items))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $orderItems = [];
            $subtotal = 0;

            foreach ($items as $productId => $quantity) {
                $product = $products->get($productId);

                if (! $product || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => 'Salah satu produk di keranjang sudah tidak tersedia.',
                    ]);
                }

                if ($quantity > $product->stock) {
                    throw ValidationException::withMessages([
                        'items' => "Stok {$product->name} tersisa {$product->stock}. Perbarui jumlah di keranjang.",
                    ]);
                }

                $lineTotal = $product->price * $quantity;
                $subtotal += $lineTotal;

                $orderItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'unit_price' => $product->price,
                    'line_total' => $lineTotal,
                ];
            }

            $shippingCost = $this->shippingCost($subtotal, $payload['shipping_method']);
            $status = $payload['payment_method'] === 'cod' ? 'processing' : 'pending_payment';

            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => Order::generateNumber(),
                'status' => $status,
                'payment_status' => 'unpaid',
                'payment_method' => $payload['payment_method'],
                'shipping_method' => $payload['shipping_method'],
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'discount_amount' => 0,
                'total' => $subtotal + $shippingCost,
                'customer_name' => $payload['customer_name'],
                'customer_email' => $payload['customer_email'],
                'customer_phone' => $payload['customer_phone'],
                'address' => $payload['address'],
                'city' => $payload['city'],
                'province' => $payload['province'],
                'postal_code' => $payload['postal_code'],
                'notes' => $payload['notes'] ?? null,
            ]);

            foreach ($orderItems as $item) {
                /** @var Product $product */
                $product = $item['product'];

                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_slug' => $product->slug,
                    'sku' => $product->sku,
                    'image' => $product->image,
                    'unit_price' => $item['unit_price'],
                    'quantity' => $item['quantity'],
                    'line_total' => $item['line_total'],
                    'specs' => $product->specs,
                ]);

                $product->decrement('stock', $item['quantity']);
                $product->increment('sold_count', $item['quantity']);
            }

            $order->histories()->create([
                'status' => $status,
                'note' => $status === 'processing'
                    ? 'Pesanan dibuat. Pembayaran dilakukan saat pesanan diterima.'
                    : 'Pesanan dibuat. Menunggu konfirmasi pembayaran.',
                'changed_by' => null,
            ]);

            return $order->load(['items', 'histories.changedBy', 'user']);
        });
    }

    public function cancelOrder(Order $order, ?User $actor = null, ?string $reason = null): Order
    {
        return DB::transaction(function () use ($order, $actor, $reason) {
            $order = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();
            $order->load('items');

            foreach ($order->items as $item) {
                if ($item->product_id) {
                    $product = Product::whereKey($item->product_id)->lockForUpdate()->first();

                    if ($product) {
                        $product->increment('stock', $item->quantity);
                        $product->decrement('sold_count', min($product->sold_count, $item->quantity));
                    }
                }
            }

            $order->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
            ]);

            $order->histories()->create([
                'status' => 'cancelled',
                'note' => $reason ?: 'Pesanan dibatalkan.',
                'changed_by' => $actor?->id,
            ]);

            return $order->fresh(['items', 'histories.changedBy', 'user']);
        });
    }

    private function normalizeItems(array $items): array
    {
        $normalized = [];

        foreach ($items as $item) {
            $productId = (int) ($item['product_id'] ?? 0);
            $quantity = (int) ($item['quantity'] ?? 0);

            if ($productId > 0 && $quantity > 0) {
                $normalized[$productId] = ($normalized[$productId] ?? 0) + $quantity;
            }
        }

        return $normalized;
    }
}
