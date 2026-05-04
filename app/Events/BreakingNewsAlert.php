<?php

namespace App\Events;

use App\Models\Article;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class BreakingNewsAlert implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Article $article) {}

    public function broadcastOn(): array
    {
        return [new Channel('breaking-news')];
    }

    public function broadcastAs(): string
    {
        return 'breaking.news';
    }

    public function broadcastWith(): array
    {
        return [
            'id'      => $this->article->id,
            'title'   => $this->article->title,
            'slug'    => $this->article->slug,
            'excerpt' => $this->article->excerpt,
        ];
    }
}
