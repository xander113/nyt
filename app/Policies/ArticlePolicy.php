<?php

namespace App\Policies;

use App\Models\Article;
use App\Models\User;

class ArticlePolicy
{
    /**
     * Administrators bypass all checks.
     */
    public function before(User $user, string $ability): ?bool
    {
        if ($user->isAdministrator()) {
            return true;
        }

        return null;
    }

    public function viewAny(?User $user): bool
    {
        return true; // Anyone may list published articles
    }

    public function view(?User $user, Article $article): bool
    {
        if ($article->status === 'published') {
            return true;
        }

        // Drafts/archived only visible to author
        return $user && $article->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->canPublish();
    }

    public function update(User $user, Article $article): bool
    {
        return $user->canPublish() && $article->user_id === $user->id;
    }

    public function delete(User $user, Article $article): bool
    {
        return $article->user_id === $user->id;
    }

    public function publish(User $user, Article $article): bool
    {
        return $user->canPublish() && $article->user_id === $user->id;
    }

    public function archive(User $user, Article $article): bool
    {
        return $article->user_id === $user->id;
    }
}
