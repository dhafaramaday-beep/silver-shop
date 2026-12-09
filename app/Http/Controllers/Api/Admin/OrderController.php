<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\AuditLog;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(array_keys(Order::STATUS_LABELS))],
            'payment_status' => ['nullable', 'in:unpaid,paid,refunded'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $orders = Order::query()
            ->with('user')
            ->withCount('items')
            ->when($validated['q'] ?? null, function ($query, string $search) {
                $query->where(function ($query) use ($search) {
                    $query->whereLike('order_number', "%{$search}%")
                        ->orWhereLike('customer_name', "%{$search}%")
                        ->orWhereLike('customer_email', "%{$search}%");
                });
            })
            ->when($validated['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($validated['payment_status'] ?? null, fn ($query, $status) => $query->where('payment_status', $status))
            ->latest()
            ->paginate($validated['per_page'] ?? 15)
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
        $order = Order::with(['items', 'histories.changedBy', 'user'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        return OrderResource::make($order);
    }

    public function updateStatus(Request $request, string $orderNumber, CheckoutService $checkout)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(array_keys(Order::STATUS_LABELS))],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $order = Order::with(['items', 'histories.changedBy', 'user'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if (! $order->canTransitionTo($validated['status'])) {
            throw ValidationException::withMessages([
                'status' => 'Perubahan status tersebut tidak diizinkan untuk pesanan ini.',
            ]);
        }

        if ($validated['status'] === 'cancelled') {
            $order = $checkout->cancelOrder(
                $order,
                $request->user(),
                $validated['note'] ?: 'Pesanan dibatalkan oleh admin.'
            );
        } else {
            $order = DB::transaction(function () use ($order, $validated, $request) {
                $order = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();
                $previousStatus = $order->status;
                $updates = ['status' => $validated['status']];

                if ($validated['status'] === 'paid') {
                    $updates['payment_status'] = 'paid';
                    $updates['paid_at'] = now();
                }

                if ($validated['status'] === 'completed') {
                    $updates['completed_at'] = now();

                    if ($order->payment_method === 'cod') {
                        $updates['payment_status'] = 'paid';
                        $updates['paid_at'] = now();
                    }
                }

                if ($validated['status'] === 'refunded') {
                    $updates['payment_status'] = 'refunded';
                }

                $order->update($updates);
                $order->histories()->create([
                    'status' => $validated['status'],
                    'note' => $validated['note'] ?: 'Status pesanan diperbarui oleh admin.',
                    'changed_by' => $request->user()->id,
                ]);

                AuditLog::create([
                    'user_id' => $request->user()->id,
                    'action' => 'order.status_updated',
                    'subject_type' => Order::class,
                    'subject_id' => $order->id,
                    'description' => "Status pesanan {$order->order_number} diperbarui.",
                    'meta' => [
                        'from' => $previousStatus,
                        'to' => $validated['status'],
                        'note' => $validated['note'],
                    ],
                    'ip_address' => $request->ip(),
                ]);

                return $order->fresh(['items', 'histories.changedBy', 'user']);
            });
        }

        return OrderResource::make($order)->additional(['message' => 'Status pesanan berhasil diperbarui.']);
    }
}
