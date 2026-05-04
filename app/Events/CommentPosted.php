<?php

namespace App\Events;

use App\Models\Comment;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CommentPosted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Comment $comment) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('article.' . $this->comment->article_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'comment.posted';
    }

    public function broadcastWith(): array
    {
        return [
            'id'         => $this->comment->id,
            'content'    => $this->comment->content,
            'parent_id'  => $this->comment->parent_id,
            'created_at' => $this->comment->created_at?->toIso8601String(),
            'created_ago'=> $this->comment->created_at?->diffForHumans(),
            'author'     => [
                'id'   => $this->comment->author?->id,
                'name' => $this->comment->author?->name,
            ],
        ];
    }
}
