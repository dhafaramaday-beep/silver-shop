<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'category_id',
    'name',
    'slug',
    'brand',
    'sku',
    'tagline',
    'description',
    'price',
    'compare_at_price',
    'stock',
    'sold_count',
    'image',
    'gallery',
    'specs',
    'is_featured',
    'is_active',
])]
class Product extends Model
{
    protected $appends = ['image_url', 'discount_percentage', 'in_stock'];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'compare_at_price' => 'integer',
            'stock' => 'integer',
            'sold_count' => 'integer',
            'gallery' => 'array',
            'specs' => 'array',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true)->where('is_active', true);
    }

    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn () => Category::publicUrl($this->image, 'images/product-placeholder.svg'));
    }

    protected function inStock(): Attribute
    {
        return Attribute::get(fn () => $this->stock > 0);
    }

    protected function discountPercentage(): Attribute
    {
        return Attribute::get(function () {
            if (! $this->compare_at_price || $this->compare_at_price <= $this->price) {
                return 0;
            }

            return (int) round((($this->compare_at_price - $this->price) / $this->compare_at_price) * 100);
        });
    }
}
