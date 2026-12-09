<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PromotionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'description' => $this->description,
            'badge' => $this->badge,
            'discount_label' => $this->discount_label,
            'cta_label' => $this->cta_label,
            'cta_url' => $this->cta_url,
            'image_url' => $this->image_url,
            'is_featured' => $this->is_featured,
            'is_active' => $this->is_active,
            'is_live' => $this->is_live,
            'starts_at' => $this->starts_at?->toIso8601String(),
            'ends_at' => $this->ends_at?->toIso8601String(),
            'sort_order' => $this->sort_order,
        ];
    }
}
