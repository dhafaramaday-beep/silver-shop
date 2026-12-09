<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'title',
    'subtitle',
    'description',
    'badge',
    'discount_label',
    'cta_label',
    'cta_url',
    'image',
    'is_featured',
    'is_active',
    'starts_at',
    'ends_at',
    'sort_order',
])]
class Promotion extends Model
{
    protected $appends = ['image_url', 'is_live'];

    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'sort_order' => 'integer',
        ];
    }

    public function scopeLive(Builder $query): Builder
    {
        return $query
            ->where('is_active', true)
            ->where(fn (Builder $query) => $query->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn (Builder $query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()));
    }

    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn () => Category::publicUrl($this->image, 'images/hero-watch.jpg'));
    }

    protected function isLive(): Attribute
    {
        return Attribute::get(fn () => $this->is_active
            && (! $this->starts_at || $this->starts_at->isPast())
            && (! $this->ends_at || $this->ends_at->isFuture()));
    }
}
