<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\FaqResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\PromotionResource;
use App\Models\Category;
use App\Models\Faq;
use App\Models\Product;
use App\Models\Promotion;
use Illuminate\Http\Request;

class ShopController extends Controller
{
    public function home()
    {
        $promotions = Promotion::live()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->get();

        $hero = $promotions->firstWhere('is_featured', true) ?? $promotions->first();
        $secondaryPromotions = $promotions
            ->reject(fn (Promotion $promotion) => $hero && $promotion->id === $hero->id)
            ->take(3)
            ->values();

        $featuredProducts = Product::with('category')
            ->featured()
            ->orderByDesc('sold_count')
            ->orderByDesc('created_at')
            ->limit(8)
            ->get();

        $newProducts = Product::with('category')
            ->active()
            ->latest()
            ->limit(4)
            ->get();

        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'hero' => $hero ? PromotionResource::make($hero) : null,
            'promotions' => PromotionResource::collection($secondaryPromotions),
            'featured_products' => ProductResource::collection($featuredProducts),
            'new_products' => ProductResource::collection($newProducts),
            'categories' => CategoryResource::collection($categories),
        ]);
    }

    public function products(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'category' => ['nullable', 'string', 'max:100'],
            'brand' => ['nullable', 'string', 'max:100'],
            'min_price' => ['nullable', 'integer', 'min:0'],
            'max_price' => ['nullable', 'integer', 'min:0'],
            'availability' => ['nullable', 'in:in_stock,out_of_stock'],
            'featured' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'in:featured,newest,price_low,price_high,name'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
        ]);

        $query = Product::query()->with('category')->active();

        if ($search = $validated['q'] ?? null) {
            $query->where(function ($query) use ($search) {
                $query->whereLike('name', "%{$search}%")
                    ->orWhereLike('brand', "%{$search}%")
                    ->orWhereLike('sku', "%{$search}%")
                    ->orWhereLike('tagline', "%{$search}%");
            });
        }

        if ($category = $validated['category'] ?? null) {
            $query->whereHas('category', fn ($query) => $query->where('slug', $category));
        }

        if ($brand = $validated['brand'] ?? null) {
            $query->where('brand', $brand);
        }

        if (isset($validated['min_price'])) {
            $query->where('price', '>=', $validated['min_price']);
        }

        if (isset($validated['max_price'])) {
            $query->where('price', '<=', $validated['max_price']);
        }

        match ($validated['availability'] ?? null) {
            'in_stock' => $query->where('stock', '>', 0),
            'out_of_stock' => $query->where('stock', 0),
            default => null,
        };

        if (! empty($validated['featured'])) {
            $query->where('is_featured', true);
        }

        match ($validated['sort'] ?? 'featured') {
            'newest' => $query->latest(),
            'price_low' => $query->orderBy('price'),
            'price_high' => $query->orderByDesc('price'),
            'name' => $query->orderBy('name'),
            default => $query->orderByDesc('is_featured')->orderByDesc('sold_count')->orderByDesc('created_at'),
        };

        $perPage = $validated['per_page'] ?? 12;
        $products = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'data' => ProductResource::collection($products->items())->resolve($request),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
                'from' => $products->firstItem(),
                'to' => $products->lastItem(),
            ],
        ]);
    }

    public function product(Request $request, string $slug)
    {
        $product = Product::with('category')->active()->where('slug', $slug)->firstOrFail();

        $related = Product::with('category')
            ->active()
            ->whereKeyNot($product->id)
            ->when($product->category_id, fn ($query) => $query->where('category_id', $product->category_id))
            ->orderByDesc('is_featured')
            ->limit(4)
            ->get();

        return response()->json([
            'product' => ProductResource::make($product)->resolve($request),
            'related' => ProductResource::collection($related)->resolve($request),
        ]);
    }

    public function categories()
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->orderBy('sort_order')
            ->get();

        return CategoryResource::collection($categories);
    }

    public function promotions()
    {
        return PromotionResource::collection(
            Promotion::live()->orderByDesc('is_featured')->orderBy('sort_order')->get()
        );
    }

    public function faqs()
    {
        return FaqResource::collection(
            Faq::where('is_active', true)->orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function meta()
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'categories' => CategoryResource::collection($categories)->resolve(),
            'brands' => Product::query()->active()->distinct()->orderBy('brand')->pluck('brand'),
            'price_range' => [
                'min' => (int) Product::query()->active()->min('price'),
                'max' => (int) Product::query()->active()->max('price'),
            ],
        ]);
    }
}
