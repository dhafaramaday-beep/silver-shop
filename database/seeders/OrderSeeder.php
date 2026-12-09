<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\CheckoutService;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $nadia = User::where('email', 'user@silvershop.id')->firstOrFail();
        $bagas = User::where('email', 'bagas@example.com')->firstOrFail();
        $admin = User::where('email', 'admin@silvershop.id')->firstOrFail();
        $products = Product::all()->keyBy('sku');
        $checkout = app(CheckoutService::class);

        $orders = [
            [
                'user' => $nadia,
                'items' => [['sku' => 'TS-T109410', 'quantity' => 1], ['sku' => 'TS-T006527', 'quantity' => 1]],
                'status' => 'completed',
                'payment_method' => 'bank_transfer',
                'shipping_method' => 'reguler',
                'created_at' => now()->subDays(6)->setTime(10, 14),
                'note' => 'Tolong dibungkus sebagai hadiah.',
            ],
            [
                'user' => $nadia,
                'items' => [['sku' => 'FS-FS5384', 'quantity' => 2]],
                'status' => 'shipped',
                'payment_method' => 'qris',
                'shipping_method' => 'express',
                'created_at' => now()->subDays(3)->setTime(15, 42),
                'note' => null,
            ],
            [
                'user' => $nadia,
                'items' => [['sku' => 'RX-124270', 'quantity' => 1]],
                'status' => 'processing',
                'payment_method' => 'bank_transfer',
                'shipping_method' => 'reguler',
                'created_at' => now()->subDays(2)->setTime(9, 25),
                'note' => 'Mohon hubungi sebelum pengiriman.',
            ],
            [
                'user' => $nadia,
                'items' => [['sku' => 'FS-FS4550', 'quantity' => 1]],
                'status' => 'pending_payment',
                'payment_method' => 'qris',
                'shipping_method' => 'reguler',
                'created_at' => now()->subDay()->setTime(20, 8),
                'note' => null,
            ],
            [
                'user' => $nadia,
                'items' => [['sku' => 'NT-NASC01', 'quantity' => 1]],
                'status' => 'cancelled',
                'payment_method' => 'bank_transfer',
                'shipping_method' => 'express',
                'created_at' => now()->subDays(4)->setTime(13, 3),
                'note' => 'Rencana berubah.',
            ],
            [
                'user' => $bagas,
                'items' => [['sku' => 'CT-BN0225', 'quantity' => 1], ['sku' => 'BR-BN0021', 'quantity' => 1]],
                'status' => 'completed',
                'payment_method' => 'bank_transfer',
                'shipping_method' => 'reguler',
                'created_at' => now()->subDays(9)->setTime(11, 30),
                'note' => null,
            ],
        ];

        foreach ($orders as $seed) {
            /** @var User $user */
            $user = $seed['user'];
            $createdAt = Carbon::parse($seed['created_at']);
            $status = $seed['status'];

            $subtotal = 0;
            $orderItems = [];

            foreach ($seed['items'] as $item) {
                /** @var Product $product */
                $product = $products[$item['sku']];
                $lineTotal = $product->price * $item['quantity'];
                $subtotal += $lineTotal;

                $orderItems[] = [
                    'product' => $product,
                    'quantity' => $item['quantity'],
                    'line_total' => $lineTotal,
                ];
            }

            $shippingCost = $checkout->shippingCost($subtotal, $seed['shipping_method']);
            $final = $this->statusFlow($status, $createdAt);
            $lastStep = end($final);

            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => 'SS-'.$createdAt->format('Ymd').'-'.str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT),
                'status' => $status,
                'payment_status' => match ($status) {
                    'paid', 'processing', 'shipped', 'completed' => 'paid',
                    'refunded' => 'refunded',
                    default => 'unpaid',
                },
                'payment_method' => $seed['payment_method'],
                'shipping_method' => $seed['shipping_method'],
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'discount_amount' => 0,
                'total' => $subtotal + $shippingCost,
                'customer_name' => $user->name,
                'customer_email' => $user->email,
                'customer_phone' => $user->phone ?? '0812-0000-0000',
                'address' => $user->address ?? 'Alamat pelanggan',
                'city' => $user->city ?? 'Jakarta',
                'province' => $user->province ?? 'DKI Jakarta',
                'postal_code' => $user->postal_code ?? '12410',
                'notes' => $seed['note'],
                'paid_at' => in_array($status, ['paid', 'processing', 'shipped', 'completed'], true) ? $final[1]['at'] ?? $createdAt->copy()->addHour() : null,
                'completed_at' => $status === 'completed' ? $lastStep['at'] : null,
                'cancelled_at' => $status === 'cancelled' ? $lastStep['at'] : null,
            ]);

            DB::table('orders')->where('id', $order->id)->update([
                'created_at' => $createdAt,
                'updated_at' => $lastStep['at'],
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
                    'unit_price' => $product->price,
                    'quantity' => $item['quantity'],
                    'line_total' => $item['line_total'],
                    'specs' => $product->specs,
                ]);
            }

            foreach ($final as $index => $step) {
                DB::table('order_status_histories')->insert([
                    'order_id' => $order->id,
                    'status' => $step['status'],
                    'note' => $this->noteFor($step['status']),
                    'changed_by' => $index === 0 ? null : $admin->id,
                    'created_at' => $step['at'],
                    'updated_at' => $step['at'],
                ]);
            }
        }
    }

    private function statusFlow(string $status, Carbon $createdAt): array
    {
        $flow = [
            ['status' => 'pending_payment', 'at' => $createdAt->copy()],
        ];

        if ($status === 'pending_payment') {
            return $flow;
        }

        if ($status === 'cancelled') {
            $flow[] = ['status' => 'cancelled', 'at' => $createdAt->copy()->addHours(2)];

            return $flow;
        }

        $flow[] = ['status' => 'paid', 'at' => $createdAt->copy()->addHours($status === 'shipped' ? 2 : 1)];

        if ($status === 'paid') {
            return $flow;
        }

        $flow[] = ['status' => 'processing', 'at' => $createdAt->copy()->addDay()];

        if ($status === 'processing') {
            return $flow;
        }

        $flow[] = ['status' => 'shipped', 'at' => $createdAt->copy()->addDays(2)];

        if ($status === 'shipped') {
            return $flow;
        }

        if ($status === 'completed') {
            $flow[] = ['status' => 'completed', 'at' => $createdAt->copy()->addDays(4)];
        }

        return $flow;
    }

    private function noteFor(string $status): string
    {
        return match ($status) {
            'pending_payment' => 'Pesanan dibuat. Menunggu konfirmasi pembayaran.',
            'paid' => 'Pembayaran berhasil diverifikasi.',
            'processing' => 'Pesanan sedang disiapkan oleh tim Silver Shop.',
            'shipped' => 'Pesanan diserahkan kepada kurir.',
            'completed' => 'Pesanan telah diterima pelanggan.',
            'cancelled' => 'Pesanan dibatalkan oleh pelanggan.',
            'refunded' => 'Pengembalian dana telah diproses.',
            default => 'Status pesanan diperbarui.',
        };
    }
}
