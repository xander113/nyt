<?php

namespace App\Http\Controllers;

use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JournalistController extends Controller
{
    public function __construct()
    {
        $this->middleware(function (Request $request, $next) {
            if (! $request->user()?->canPublish()) {
                abort(403);
            }

            return $next($request);
        });
    }

    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        $articles = Article::where('user_id', $user->id)
            ->with('category')
            ->withCount('allComments')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $stats = [
            'total'     => Article::where('user_id', $user->id)->count(),
            'published' => Article::where('user_id', $user->id)->where('status', 'published')->count(),
            'drafts'    => Article::where('user_id', $user->id)->where('status', 'draft')->count(),
            'total_views' => Article::where('user_id', $user->id)->sum('views_count'),
        ];

        return Inertia::render('Journalist/Dashboard', [
            'articles' => ArticleResource::collection($articles),
            'stats'    => $stats,
            'filters'  => $request->only(['status']),
        ]);
    }
}
