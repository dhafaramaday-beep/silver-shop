<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PromotionResource;
use App\Models\AuditLog;
use App\Models\Promotion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PromotionController extends Controller
{
    public function index()
    {
        return PromotionResource::collection(
            Promotion::orderByDesc('is_featured')->orderBy('sort_order')->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());
        $validated['is_featured'] = $request->boolean('is_featured');
        $validated['is_active'] = $request->boolean('is_active', true);
        $validated['cta_label'] = $validated['cta_label'] ?? 'Lihat koleksi';
        $validated['cta_url'] = $validated['cta_url'] ?? '/shop';
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('promotions', 'public');
        }

        $promotion = Promotion::create($validated);
        $this->audit($request, 'promotion.created', $promotion, 'Promosi baru ditambahkan.');

        return PromotionResource::make($promotion)->additional(['message' => 'Promosi berhasil ditambahkan.']);
    }

    public function update(Request $request, Promotion $promotion)
    {
        $validated = $request->validate($this->rules());
        $validated['is_featured'] = $request->boolean('is_featured');
        $validated['is_active'] = $request->boolean('is_active', true);
        $validated['cta_label'] = $validated['cta_label'] ?? 'Lihat koleksi';
        $validated['cta_url'] = $validated['cta_url'] ?? '/shop';
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        if ($request->hasFile('image')) {
            $this->deleteStoredImage($promotion->image);
            $validated['image'] = $request->file('image')->store('promotions', 'public');
        }

        if ($request->boolean('remove_image')) {
            $this->deleteStoredImage($promotion->image);
            $validated['image'] = null;
        }

        $promotion->update($validated);
        $this->audit($request, 'promotion.updated', $promotion, 'Promosi diperbarui.');

        return PromotionResource::make($promotion->fresh())->additional(['message' => 'Promosi berhasil diperbarui.']);
    }

    public function destroy(Request $request, Promotion $promotion)
    {
        $this->deleteStoredImage($promotion->image);
        $title = $promotion->title;
        $promotion->delete();
        $this->audit($request, 'promotion.deleted', $promotion, 'Promosi dihapus.', ['title' => $title]);

        return response()->json(['message' => 'Promosi berhasil dihapus.']);
    }

    private function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:2000'],
            'badge' => ['nullable', 'string', 'max:60'],
            'discount_label' => ['nullable', 'string', 'max:80'],
            'cta_label' => ['nullable', 'string', 'max:60'],
            'cta_url' => ['nullable', 'string', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
        ];
    }

    private function deleteStoredImage(?string $image): void
    {
        if ($image && ! Str::startsWith($image, ['http://', 'https://', '/'])) {
            Storage::disk('public')->delete($image);
        }
    }

    private function audit(Request $request, string $action, Promotion $promotion, string $description, array $meta = []): void
    {
        AuditLog::create([
            'user_id' => $request->user()->id,
            'action' => $action,
            'subject_type' => Promotion::class,
            'subject_id' => $promotion->id,
            'description' => $description,
            'meta' => $meta,
            'ip_address' => $request->ip(),
        ]);
    }
}
