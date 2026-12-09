<?php

namespace App\Http\Resources;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'payment_status' => $this->payment_status,
            'payment_method' => $this->payment_method,
            'payment_method_label' => $this->payment_method_label,
            'shipping_method' => $this->shipping_method,
            'shipping_method_label' => $this->shipping_method_label,
            'subtotal' => $this->subtotal,
            'shipping_cost' => $this->shipping_cost,
            'discount_amount' => $this->discount_amount,
            'total' => $this->total,
            'customer_name' => $this->customer_name,
            'customer_email' => $this->customer_email,
            'customer_phone' => $this->customer_phone,
            'address' => $this->address,
            'city' => $this->city,
            'province' => $this->province,
            'postal_code' => $this->postal_code,
            'notes' => $this->notes,
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'items_count' => $this->whenCounted('items'),
            'histories' => OrderStatusHistoryResource::collection($this->whenLoaded('histories')),
            'available_statuses' => collect(Order::allowedTransitions()[$this->status] ?? [])
                ->map(fn (string $status) => [
                    'value' => $status,
                    'label' => Order::STATUS_LABELS[$status] ?? $status,
                ])
                ->values()
                ->all(),
            'user' => new UserResource($this->whenLoaded('user')),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
