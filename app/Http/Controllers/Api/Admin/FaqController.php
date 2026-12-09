<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\FaqResource;
use App\Models\AuditLog;
use App\Models\Faq;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    public function index()
    {
        return FaqResource::collection(
            Faq::orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());
        $validated['is_active'] = $request->boolean('is_active', true);
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        $faq = Faq::create($validated);
        $this->audit($request, 'faq.created', $faq, 'FAQ baru ditambahkan.');

        return FaqResource::make($faq)->additional(['message' => 'FAQ berhasil ditambahkan.']);
    }

    public function update(Request $request, Faq $faq)
    {
        $validated = $request->validate($this->rules());
        $validated['is_active'] = $request->boolean('is_active', true);
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        $faq->update($validated);
        $this->audit($request, 'faq.updated', $faq, 'FAQ diperbarui.');

        return FaqResource::make($faq->fresh())->additional(['message' => 'FAQ berhasil diperbarui.']);
    }

    public function destroy(Request $request, Faq $faq)
    {
        $question = $faq->question;
        $faq->delete();
        $this->audit($request, 'faq.deleted', $faq, 'FAQ dihapus.', ['question' => $question]);

        return response()->json(['message' => 'FAQ berhasil dihapus.']);
    }

    private function rules(): array
    {
        return [
            'category' => ['required', 'string', 'max:80'],
            'question' => ['required', 'string', 'max:255'],
            'answer' => ['required', 'string', 'max:5000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    private function audit(Request $request, string $action, Faq $faq, string $description, array $meta = []): void
    {
        AuditLog::create([
            'user_id' => $request->user()->id,
            'action' => $action,
            'subject_type' => Faq::class,
            'subject_id' => $faq->id,
            'description' => $description,
            'meta' => $meta,
            'ip_address' => $request->ip(),
        ]);
    }
}
