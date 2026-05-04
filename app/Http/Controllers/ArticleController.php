<?php

namespace App\Http\Controllers;

use App\Events\ArticlePublished;
use App\Events\BreakingNewsAlert;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use App\Http\Resources\ArticleResource;
use App\Http\Resources\CommentResource;
use App\Models\Article;
use App\Models\Category;
use App\Models\Tag;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    // ─── Public listing ───────────────────────────────────────────────────────

    public function index(Request $request): Response
    {
        $query = Article::query()
            ->published()
            ->with(['author', 'category', 'tags'])
            ->withCount('allComments')
            ->latest('published_at');

        if ($request->filled('category')) {
            $query->forCategory($request->category);
        }

        if ($request->filled('search')) {
            $term = '%' . str_replace(['%', '_'], ['\%', '\_'], $request->search) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                    ->orWhere('excerpt', 'like', $term);
            });
        }

        if ($request->filled('tag')) {
            $query->whereHas('tags', fn ($q) => $q->where('slug', $request->tag));
        }

        $articles   = $query->paginate(15)->withQueryString();
        $categories = Category::withCount(['publishedArticles'])->orderBy('name')->get();
        $breaking   = Article::breaking()->with('category')->latest('published_at')->take(3)->get();

        return Inertia::render('Articles/Index', [
            'articles'   => ArticleResource::collection($articles),
            'categories' => $categories,
            'breaking'   => ArticleResource::collection($breaking),
            'filters'    => $request->only(['category', 'search', 'tag']),
        ]);
    }

    // ─── Homepage ─────────────────────────────────────────────────────────────

    public function home(): Response
    {
        $featured = Article::query()
            ->published()
            ->with(['author', 'category', 'tags'])
            ->withCount('allComments')
            ->latest('published_at')
            ->take(10)
            ->get();

        $breaking   = Article::breaking()->with('category')->latest('published_at')->take(5)->get();
        $categories = Category::withCount(['publishedArticles'])->orderBy('name')->get();

        $byCategory = Category::with([
            'publishedArticles' => fn ($q) => $q
                ->with('author')
                ->latest('published_at')
                ->take(4),
        ])
            ->whereHas('publishedArticles')
            ->take(4)
            ->get();

        return Inertia::render('Home/Index', [
            'featured'   => ArticleResource::collection($featured),
            'breaking'   => ArticleResource::collection($breaking),
            'categories' => $categories,
            'byCategory' => $byCategory,
        ]);
    }

    // ─── Show single article ──────────────────────────────────────────────────

    public function show(Request $request, Article $article): Response
    {
        if ($article->status !== 'published') {
            // Non-published articles only visible to author/admin
            if (! $request->user() || (
                $request->user()->id !== $article->user_id &&
                ! $request->user()->isAdministrator()
            )) {
                abort(404);
            }
        }

        // Increment view count non-critically
        try {
            $article->incrementViews();
        } catch (\Throwable $e) {
            Log::error('View increment failed', ['error' => $e->getMessage()]);
        }

        $article->load(['author', 'category', 'tags', 'comments.author', 'comments.replies.author']);
        $article->loadCount('allComments');

        $related = Article::query()
            ->published()
            ->where('id', '!=', $article->id)
            ->where('category_id', $article->category_id)
            ->with('author', 'category')
            ->latest('published_at')
            ->take(4)
            ->get();

        return Inertia::render('Articles/Show', [
            'article' => new ArticleResource($article),
            'related' => ArticleResource::collection($related),
            'comments'=> CommentResource::collection($article->comments),
        ]);
    }

    // ─── Create / Store ───────────────────────────────────────────────────────

    public function create(): Response
    {
        $this->authorize('create', Article::class);

        return Inertia::render('Articles/Create', [
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'tags'       => Tag::orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(StoreArticleRequest $request): RedirectResponse
    {
        $this->authorize('create', Article::class);

        try {
            DB::beginTransaction();

            $data = $request->validated();

            if ($request->hasFile('featured_image')) {
                $data['featured_image'] = $request->file('featured_image')
                    ->store('articles/images', 'public');
            }

            if ($data['status'] === 'published') {
                $data['published_at'] = now();
            }

            $article = $request->user()->articles()->create($data);

            // Sync tags
            $tagIds = $this->resolveTagIds($data['tags'] ?? []);
            $article->tags()->sync($tagIds);

            DB::commit();

            // Broadcast events safely
            if ($article->status === 'published') {
                try {
                    event(new ArticlePublished($article->load('category', 'author')));
                    if ($article->is_breaking) {
                        event(new BreakingNewsAlert($article));
                    }
                } catch (\Throwable $e) {
                    Log::error('Broadcast failed on article publish', ['error' => $e->getMessage()]);
                }
            }

            return redirect('/articles/' . $article->slug)
                ->with('success', 'Article created successfully.');

        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Article creation failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['general' => 'Failed to create article. Please try again.']);
        }
    }

    // ─── Edit / Update ────────────────────────────────────────────────────────

    public function edit(Article $article): Response
    {
        $this->authorize('update', $article);

        $article->load(['tags', 'category']);

        return Inertia::render('Articles/Edit', [
            'article'    => new ArticleResource($article),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'tags'       => Tag::orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    public function update(UpdateArticleRequest $request, Article $article): RedirectResponse
    {
        $this->authorize('update', $article);

        try {
            DB::beginTransaction();

            $data           = $request->validated();
            $wasUnpublished = $article->status !== 'published';

            if ($request->hasFile('featured_image')) {
                if ($article->featured_image) {
                    Storage::disk('public')->delete($article->featured_image);
                }
                $data['featured_image'] = $request->file('featured_image')
                    ->store('articles/images', 'public');
            }

            if (($data['status'] ?? null) === 'published' && $wasUnpublished) {
                $data['published_at'] = now();
            }

            $article->update($data);

            if (isset($data['tags'])) {
                $tagIds = $this->resolveTagIds($data['tags']);
                $article->tags()->sync($tagIds);
            }

            DB::commit();

            if ($wasUnpublished && $article->status === 'published') {
                try {
                    event(new ArticlePublished($article->load('category', 'author')));
                    if ($article->is_breaking) {
                        event(new BreakingNewsAlert($article));
                    }
                } catch (\Throwable $e) {
                    Log::error('Broadcast failed on article update-publish', ['error' => $e->getMessage()]);
                }
            }

            return redirect('/articles/' . $article->slug)
                ->with('success', 'Article updated successfully.');

        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Article update failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['general' => 'Failed to update article. Please try again.']);
        }
    }

    // ─── Delete ───────────────────────────────────────────────────────────────

    public function destroy(Article $article): RedirectResponse
    {
        $this->authorize('delete', $article);

        try {
            if ($article->featured_image) {
                Storage::disk('public')->delete($article->featured_image);
            }
            $article->delete();
        } catch (\Throwable $e) {
            Log::error('Article deletion failed', ['error' => $e->getMessage()]);

            return back()->withErrors(['general' => 'Failed to delete article.']);
        }

        return redirect('/articles')->with('success', 'Article deleted.');
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    protected function resolveTagIds(array $tagNames): array
    {
        $ids = [];
        foreach ($tagNames as $name) {
            if (is_numeric($name)) {
                $ids[] = (int) $name;
                continue;
            }
            $tag  = Tag::firstOrCreate(
                ['name' => trim($name)],
                ['slug' => \Str::slug(trim($name))]
            );
            $ids[] = $tag->id;
        }

        return $ids;
    }
}
