<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'status' => ['nullable', Rule::in(array_keys(Order::STATUS_LABELS))],
            'q' => ['nullable', 'string', 'max:60'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:30'],
        ]);

        $orders = Order::query()
            ->whereBelongsTo($request->user())
            ->with(['items', 'histories.changedBy'])
            ->when($validated['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($validated['q'] ?? null, fn ($query, $search) => $query->whereLike('order_number', "%{$search}%"))
            ->latest()
            ->paginate($validated['per_page'] ?? 8)
            ->withQueryString();

        return response()->json([
            'data' => OrderResource::collection($orders->items())->resolve($request),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
                'from' => $orders->firstItem(),
                'to' => $orders->lastItem(),
            ],
        ]);
    }

    public function show(Request $request, string $orderNumber)
    {
        $order = $this->findOwnedOrder($request, $orderNumber);

        return OrderResource::make($order);
    }

    public function store(Request $request, CheckoutService $checkout)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:20'],
            'shipping_method' => ['required', Rule::in(array_keys(CheckoutService::SHIPPING_METHODS))],
            'payment_method' => ['required', Rule::in(array_keys(CheckoutService::PAYMENT_METHODS))],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email', 'max:190'],
            'customer_phone' => ['required', 'string', 'regex:/^[0-9+()\-\s]{8,25}$/'],
            'address' => ['required', 'string', 'min:10', 'max:500'],
            'city' => ['required', 'string', 'max:100'],
            'province' => ['required', 'string', 'max:100'],
            'postal_code' => ['required', 'string', 'regex:/^[0-9]{5}$/'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $order = $checkout->createOrder($request->user(), $validated);

        return OrderResource::make($order)
            ->additional(['message' => 'Pesanan berhasil dibuat.'])
            ->response()
            ->setStatusCode(201);
    }

    public function cancel(Request $request, string $orderNumber, CheckoutService $checkout)
    {
        $order = $this->findOwnedOrder($request, $orderNumber);

        if ($order->status !== 'pending_payment') {
            throw ValidationException::withMessages([
                'order' => 'Pesanan hanya dapat dibatalkan sebelum pembayaran dikonfirmasi.',
            ]);
        }

        $order = $checkout->cancelOrder($order, $request->user(), 'Pesanan dibatalkan oleh pelanggan.');

        return OrderResource::make($order)->additional(['message' => 'Pesanan berhasil dibatalkan.']);
    }

    private function findOwnedOrder(Request $request, string $orderNumber): Order
    {
        return Order::query()
            ->where('order_number', $orderNumber)
            ->whereBelongsTo($request->user())
            ->with(['items', 'histories.changedBy', 'user'])
            ->firstOrFail();
    }
}
