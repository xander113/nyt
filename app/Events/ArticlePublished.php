<?php

namespace App\Events;

use App\Models\Article;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ArticlePublished implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Article $article) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('news'),
            new Channel('category.' . $this->article->category_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'article.published';
    }

    public function broadcastWith(): array
    {
        return [
            'id'             => $this->article->id,
            'title'          => $this->article->title,
            'slug'           => $this->article->slug,
            'excerpt'        => $this->article->excerpt,
            'is_breaking'    => $this->article->is_breaking,
            'featured_image' => $this->article->featured_image
                ? asset('storage/' . $this->article->featured_image)
                : null,
            'published_at'   => $this->article->published_at?->toIso8601String(),
            'category'       => $this->article->category
                ? ['name' => $this->article->category->name, 'slug' => $this->article->category->slug]
                : null,
            'author'         => ['name' => $this->article->author?->name],
        ];
    }
}
