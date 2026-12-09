<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id',
    'order_number',
    'status',
    'payment_status',
    'payment_method',
    'shipping_method',
    'subtotal',
    'shipping_cost',
    'discount_amount',
    'total',
    'customer_name',
    'customer_email',
    'customer_phone',
    'address',
    'city',
    'province',
    'postal_code',
    'notes',
    'paid_at',
    'completed_at',
    'cancelled_at',
])]
class Order extends Model
{
    public const STATUS_LABELS = [
        'pending_payment' => 'Menunggu pembayaran',
        'paid' => 'Dibayar',
        'processing' => 'Diproses',
        'shipped' => 'Dikirim',
        'completed' => 'Selesai',
        'cancelled' => 'Dibatalkan',
        'refunded' => 'Pengembalian dana',
    ];

    public const PAYMENT_METHOD_LABELS = [
        'bank_transfer' => 'Transfer Bank',
        'qris' => 'QRIS',
        'cod' => 'Bayar di Tempat',
    ];

    public const SHIPPING_METHOD_LABELS = [
        'reguler' => 'Reguler',
        'express' => 'Express',
        'sameday' => 'Same Day',
    ];

    protected $appends = ['status_label', 'payment_method_label', 'shipping_method_label'];

    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'shipping_cost' => 'integer',
            'discount_amount' => 'integer',
            'total' => 'integer',
            'paid_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class)->latest();
    }

    public static function generateNumber(): string
    {
        do {
            $number = 'SS-'.now()->format('Ymd').'-'.str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);
        } while (self::where('order_number', $number)->exists());

        return $number;
    }

    public static function allowedTransitions(): array
    {
        return [
            'pending_payment' => ['paid', 'cancelled'],
            'paid' => ['processing', 'cancelled', 'refunded'],
            'processing' => ['shipped', 'cancelled', 'refunded'],
            'shipped' => ['completed', 'refunded'],
            'completed' => ['refunded'],
            'cancelled' => [],
            'refunded' => [],
        ];
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUS_LABELS[$this->status] ?? $this->status;
    }

    public function getPaymentMethodLabelAttribute(): string
    {
        return self::PAYMENT_METHOD_LABELS[$this->payment_method] ?? $this->payment_method;
    }

    public function getShippingMethodLabelAttribute(): string
    {
        return self::SHIPPING_METHOD_LABELS[$this->shipping_method] ?? $this->shipping_method;
    }

    public function canTransitionTo(string $status): bool
    {
        return in_array($status, self::allowedTransitions()[$this->status] ?? [], true);
    }
}
