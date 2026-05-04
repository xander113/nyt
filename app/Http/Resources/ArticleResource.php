<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ArticleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'title'          => $this->title,
            'slug'           => $this->slug,
            'excerpt'        => $this->excerpt,
            'content'        => $this->when(
                $request->routeIs('articles.show'),
                $this->content
            ),
            'status'         => $this->status,
            'is_breaking'    => $this->is_breaking,
            'featured_image' => $this->featured_image
                ? asset('storage/' . $this->featured_image)
                : null,
            'views_count'    => $this->views_count,
            'reading_time'   => $this->reading_time,
            'published_at'   => $this->published_at?->toIso8601String(),
            'published_date' => $this->published_at?->format('F j, Y'),
            'author'         => $this->whenLoaded('author', fn () => [
                'id'     => $this->author->id,
                'name'   => $this->author->name,
                'bio'    => $this->author->bio,
                'avatar' => $this->author->avatar
                    ? asset('storage/' . $this->author->avatar)
                    : null,
            ]),
            'category'       => $this->whenLoaded('category', fn () => [
                'id'    => $this->category->id,
                'name'  => $this->category->name,
                'slug'  => $this->category->slug,
                'color' => $this->category->color,
            ]),
            'tags'           => $this->whenLoaded('tags', fn () =>
                $this->tags->map(fn ($tag) => [
                    'id'   => $tag->id,
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                ])
            ),
            'comments_count' => $this->whenCounted('allComments'),
        ];
    }
}
