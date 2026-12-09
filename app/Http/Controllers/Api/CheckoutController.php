<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CheckoutService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CheckoutController extends Controller
{
    public function quote(Request $request, CheckoutService $checkout)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:20'],
            'shipping_method' => ['required', Rule::in(array_keys(CheckoutService::SHIPPING_METHODS))],
        ]);

        $quote = $checkout->quote($validated['items'], $validated['shipping_method']);

        return response()->json([
            ...$quote,
            'payment_methods' => collect(CheckoutService::PAYMENT_METHODS)
                ->map(fn (array $method, string $value) => ['value' => $value, ...$method])
                ->values()
                ->all(),
        ]);
    }
}
