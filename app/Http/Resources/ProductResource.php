<?php

namespace App\Http\Resources;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'brand' => $this->brand,
            'sku' => $this->sku,
            'tagline' => $this->tagline,
            'description' => $this->description,
            'price' => $this->price,
            'compare_at_price' => $this->compare_at_price,
            'discount_percentage' => $this->discount_percentage,
            'stock' => $this->stock,
            'in_stock' => $this->in_stock,
            'sold_count' => $this->sold_count,
            'image_url' => $this->image_url,
            'gallery' => collect($this->gallery ?? [])
                ->map(fn (string $image) => Category::publicUrl($image))
                ->filter()
                ->values()
                ->all(),
            'specs' => $this->specs ?? [],
            'is_featured' => $this->is_featured,
            'is_active' => $this->is_active,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
