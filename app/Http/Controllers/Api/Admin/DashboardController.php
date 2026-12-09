<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ProductResource;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $paidStatuses = ['paid', 'processing', 'shipped', 'completed'];

        $revenueSeries = collect(range(6, 0))->map(function (int $daysAgo) use ($paidStatuses) {
            $date = Carbon::today()->subDays($daysAgo);

            return [
                'date' => $date->toDateString(),
                'label' => $date->isoFormat('ddd'),
                'revenue' => (int) Order::whereIn('status', $paidStatuses)
                    ->whereBetween('created_at', [$date->copy()->startOfDay(), $date->copy()->endOfDay()])
                    ->sum('total'),
            ];
        });

        $statusCounts = collect(Order::STATUS_LABELS)
            ->map(fn (string $label, string $status) => [
                'status' => $status,
                'label' => $label,
                'count' => Order::where('status', $status)->count(),
            ])
            ->values();

        $recentOrders = Order::with('user')
            ->withCount('items')
            ->latest()
            ->limit(6)
            ->get();

        $lowStockProducts = Product::with('category')
            ->where('is_active', true)
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->limit(5)
            ->get();

        return response()->json([
            'stats' => [
                'revenue_total' => (int) Order::whereIn('status', $paidStatuses)->sum('total'),
                'orders_total' => Order::count(),
                'orders_today' => Order::whereDate('created_at', today())->count(),
                'pending_orders' => Order::whereIn('status', ['pending_payment', 'paid', 'processing'])->count(),
                'customers_total' => User::where('role', 'user')->count(),
                'products_total' => Product::count(),
                'low_stock_count' => Product::where('is_active', true)->where('stock', '<=', 5)->count(),
                'average_order_value' => (int) round(Order::whereIn('status', $paidStatuses)->avg('total') ?? 0),
            ],
            'revenue_series' => $revenueSeries,
            'status_counts' => $statusCounts,
            'recent_orders' => OrderResource::collection($recentOrders)->resolve($request),
            'low_stock_products' => ProductResource::collection($lowStockProducts)->resolve($request),
            'low_stock_threshold' => 5,
        ]);
    }
}
