<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $article = $this->route('article');

        return $this->user() && $this->user()->can('update', $article);
    }

    public function rules(): array
    {
        return [
            'title'          => ['sometimes', 'required', 'string', 'min:5', 'max:300'],
            'excerpt'        => ['nullable', 'string', 'max:500'],
            'content'        => ['sometimes', 'required', 'string', 'min:50'],
            'category_id'    => ['nullable', 'integer', 'exists:categories,id'],
            'status'         => ['sometimes', 'in:draft,published,archived'],
            'is_breaking'    => ['boolean'],
            'featured_image' => ['nullable', 'image', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
            'tags'           => ['nullable', 'array', 'max:10'],
            'tags.*'         => ['string', 'max:60'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('title')) {
            $this->merge(['title' => strip_tags($this->title)]);
        }
        if ($this->has('excerpt') && $this->excerpt) {
            $this->merge(['excerpt' => strip_tags($this->excerpt)]);
        }
        if ($this->has('is_breaking')) {
            $this->merge(['is_breaking' => (bool) $this->is_breaking]);
        }
    }
}
