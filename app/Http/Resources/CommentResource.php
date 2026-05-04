<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'content'    => $this->content,
            'created_at' => $this->created_at->toIso8601String(),
            'created_ago'=> $this->created_at->diffForHumans(),
            'parent_id'  => $this->parent_id,
            'author'     => [
                'id'   => $this->author->id,
                'name' => $this->author->name,
            ],
            'replies'    => CommentResource::collection($this->whenLoaded('replies')),
        ];
    }
}
