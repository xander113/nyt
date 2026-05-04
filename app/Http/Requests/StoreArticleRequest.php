<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class StoreArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->canPublish() ?? false;
    }

    public function rules(): array
    {
        return [
            'title'          => ['required', 'string', 'min:5', 'max:300'],
            'excerpt'        => ['nullable', 'string', 'max:500'],
            'content'        => ['required', 'string', 'min:50'],
            'category_id'    => ['nullable', 'integer', 'exists:categories,id'],
            'status'         => ['required', 'in:draft,published'],
            'is_breaking'    => ['boolean'],
            'featured_image' => ['nullable', 'image', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'tags'           => ['nullable', 'array', 'max:10'],
            'tags.*'         => ['string', 'max:60'],
        ];
    }

    public function messages(): array
    {
        return [
            'content.min' => 'Article content must be at least 50 characters.',
            'title.min'   => 'Title must be at least 5 characters.',
        ];
    }

    /**
     * Clean and normalize content after validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'title'      => strip_tags($this->title ?? ''),
            'excerpt'    => $this->excerpt ? strip_tags($this->excerpt) : null,
            'is_breaking' => (bool) ($this->is_breaking ?? false),
        ]);
    }
}
