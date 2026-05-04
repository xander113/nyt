<?php

namespace App\Http\Controllers;

use App\Http\Resources\ArticleResource;
use App\Models\Article;
use App\Models\Category;
use App\Models\Comment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function __construct()
    {
        $this->middleware(function (Request $request, $next) {
            if (! $request->user()?->isAdministrator()) {
                abort(403, 'Access denied.');
            }

            return $next($request);
        });
    }

    // ─── Dashboard ────────────────────────────────────────────────────────────

    public function dashboard(): Response
    {
        $stats = [
            'total_articles'   => Article::count(),
            'published'        => Article::where('status', 'published')->count(),
            'drafts'           => Article::where('status', 'draft')->count(),
            'total_comments'   => Comment::count(),
            'pending_comments' => Comment::where('is_approved', false)->count(),
            'total_users'      => User::count(),
            'journalists'      => User::where('role', 'journalist')->count(),
        ];

        $recentArticles = Article::with('author', 'category')
            ->latest()
            ->take(10)
            ->get();

        $pendingComments = Comment::with('author', 'article')
            ->where('is_approved', false)
            ->latest()
            ->take(10)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats'           => $stats,
            'recentArticles'  => ArticleResource::collection($recentArticles),
            'pendingComments' => $pendingComments->map(fn ($c) => [
                'id'         => $c->id,
                'content'    => $c->content,
                'created_at' => $c->created_at->diffForHumans(),
                'author'     => ['name' => $c->author->name],
                'article'    => ['title' => $c->article->title, 'slug' => $c->article->slug],
            ]),
        ]);
    }

    // ─── Users ────────────────────────────────────────────────────────────────

    public function users(Request $request): Response
    {
        $users = User::query()
            ->when($request->filled('role'), fn ($q) => $q->where('role', $request->role))
            ->when($request->filled('search'), fn ($q) => $q->where(function ($qq) use ($request) {
                $term = '%' . str_replace(['%', '_'], ['\%', '\_'], $request->search) . '%';
                $qq->where('name', 'like', $term)->orWhere('email', 'like', $term);
            }))
            ->withCount(['articles', 'comments'])
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Users', [
            'users'   => $users,
            'filters' => $request->only(['role', 'search']),
        ]);
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'role' => ['required', Rule::in(['reader', 'journalist', 'administrator'])],
        ]);

        // Prevent revoking own admin
        if ($user->id === $request->user()->id && $request->role !== 'administrator') {
            return back()->withErrors(['role' => 'You cannot demote yourself.']);
        }

        try {
            $user->update(['role' => $request->role]);
        } catch (\Throwable $e) {
            Log::error('User role update failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['role' => 'Failed to update role.']);
        }

        return back()->with('success', 'User role updated.');
    }

    // ─── Article management ───────────────────────────────────────────────────

    public function articles(Request $request): Response
    {
        $articles = Article::with('author', 'category')
            ->withCount('allComments')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = '%' . str_replace(['%', '_'], ['\%', '\_'], $request->search) . '%';
                $q->where('title', 'like', $term);
            })
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Articles', [
            'articles' => ArticleResource::collection($articles),
            'filters'  => $request->only(['status', 'search']),
        ]);
    }

    public function deleteArticle(Article $article): RedirectResponse
    {
        try {
            $article->delete();
        } catch (\Throwable $e) {
            Log::error('Admin article deletion failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['general' => 'Failed to delete article.']);
        }

        return back()->with('success', 'Article deleted.');
    }
}
