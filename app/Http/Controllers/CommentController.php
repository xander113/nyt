<?php

namespace App\Http\Controllers;

use App\Events\CommentPosted;
use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Article;
use App\Models\Comment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CommentController extends Controller
{
    public function store(StoreCommentRequest $request, Article $article): RedirectResponse
    {
        if ($article->status !== 'published') {
            abort(403, 'Cannot comment on unpublished articles.');
        }

        try {
            $comment = $article->allComments()->create([
                'user_id'    => $request->user()->id,
                'parent_id'  => $request->validated('parent_id'),
                'content'    => $request->validated('content'),
                'is_approved' => true, // Auto-approve; toggle to false for moderation
            ]);

            $comment->load('author', 'replies.author');

            try {
                event(new CommentPosted($comment));
            } catch (\Throwable $e) {
                Log::error('Comment broadcast failed', ['error' => $e->getMessage()]);
            }

        } catch (\Throwable $e) {
            Log::error('Comment creation failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['comment' => 'Failed to post comment. Please try again.']);
        }

        return back()->with('success', 'Comment posted.');
    }

    public function destroy(Request $request, Comment $comment): RedirectResponse
    {
        $this->authorize('delete', $comment);

        try {
            $comment->delete();
        } catch (\Throwable $e) {
            Log::error('Comment deletion failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['comment' => 'Failed to delete comment.']);
        }

        return back()->with('success', 'Comment removed.');
    }

    /**
     * Admin: approve a comment.
     */
    public function approve(Request $request, Comment $comment): RedirectResponse
    {
        if (! $request->user()?->isAdministrator()) {
            abort(403);
        }

        try {
            $comment->update(['is_approved' => true]);
        } catch (\Throwable $e) {
            Log::error('Comment approval failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['comment' => 'Failed to approve comment.']);
        }

        return back()->with('success', 'Comment approved.');
    }
}
