<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\AuditLog;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', 'in:active,inactive'],
            'stock' => ['nullable', 'in:low,out'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $products = Product::query()
            ->with('category')
            ->when($validated['q'] ?? null, function ($query, string $search) {
                $query->where(function ($query) use ($search) {
                    $query->whereLike('name', "%{$search}%")
                        ->orWhereLike('brand', "%{$search}%")
                        ->orWhereLike('sku', "%{$search}%");
                });
            })
            ->when($validated['status'] ?? null, fn ($query, $status) => $query->where('is_active', $status === 'active'))
            ->when($validated['stock'] ?? null, function ($query, string $stock) {
                $stock === 'out'
                    ? $query->where('stock', 0)
                    : $query->whereBetween('stock', [1, 5]);
            })
            ->latest()
            ->paginate($validated['per_page'] ?? 12)
            ->withQueryString();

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

    public function store(Request $request)
    {
        $this->mergeSpecs($request);

        $validated = $request->validate($this->rules());
        $validated['slug'] = $this->uniqueSlug($validated['name']);
        $validated['is_featured'] = $request->boolean('is_featured');
        $validated['is_active'] = $request->boolean('is_active', true);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        unset($validated['image_file']);

        $product = Product::create($validated)->load('category');

        $this->audit($request, 'product.created', $product, 'Produk baru ditambahkan.', [
            'name' => $product->name,
            'price' => $product->price,
            'stock' => $product->stock,
        ]);

        return ProductResource::make($product)->additional(['message' => 'Produk berhasil ditambahkan.']);
    }

    public function update(Request $request, Product $product)
    {
        $this->mergeSpecs($request);

        $validated = $request->validate($this->rules($product));
        $validated['is_featured'] = $request->boolean('is_featured');
        $validated['is_active'] = $request->boolean('is_active', true);

        if ($request->hasFile('image')) {
            $this->deleteStoredImage($product->image);
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        $beforeStock = $product->stock;
        $product->update($validated);
        $product = $product->fresh(['category']);

        $this->audit($request, 'product.updated', $product, 'Produk diperbarui.', [
            'name' => $product->name,
            'stock_before' => $beforeStock,
            'stock_after' => $product->stock,
            'price' => $product->price,
        ]);

        return ProductResource::make($product)->additional(['message' => 'Produk berhasil diperbarui.']);
    }

    public function destroy(Request $request, Product $product)
    {
        $this->deleteStoredImage($product->image);
        $name = $product->name;
        $product->delete();

        $this->audit($request, 'product.deleted', $product, 'Produk dihapus.', ['name' => $name]);

        return response()->json(['message' => 'Produk berhasil dihapus.']);
    }

    private function rules(?Product $product = null): array
    {
        return [
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:160'],
            'brand' => ['required', 'string', 'max:80'],
            'sku' => [
                'required',
                'string',
                'max:50',
                $product
                    ? Rule::unique('products', 'sku')->ignore($product->id)
                    : Rule::unique('products', 'sku'),
            ],
            'tagline' => ['nullable', 'string', 'max:180'],
            'description' => ['required', 'string', 'max:5000'],
            'price' => ['required', 'integer', 'min:0'],
            'compare_at_price' => ['nullable', 'integer', 'min:0', 'gt:price'],
            'stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'specs' => ['nullable', 'array', 'max:12'],
            'specs.*' => ['nullable', 'string', 'max:255'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    private function mergeSpecs(Request $request): void
    {
        $specs = $request->input('specs');

        if (is_string($specs)) {
            $decoded = json_decode($specs, true);
            $request->merge(['specs' => is_array($decoded) ? $decoded : []]);
        }
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'jam-tangan';
        $slug = $base;
        $counter = 2;

        while (Product::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function deleteStoredImage(?string $image): void
    {
        if ($image && ! Str::startsWith($image, ['http://', 'https://', '/'])) {
            Storage::disk('public')->delete($image);
        }
    }

    private function audit(Request $request, string $action, Product $product, string $description, array $meta = []): void
    {
        AuditLog::create([
            'user_id' => $request->user()->id,
            'action' => $action,
            'subject_type' => Product::class,
            'subject_id' => $product->id,
            'description' => $description,
            'meta' => $meta,
            'ip_address' => $request->ip(),
        ]);
    }
}
