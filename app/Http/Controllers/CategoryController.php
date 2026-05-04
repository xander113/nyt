<?php

namespace App\Http\Controllers;

use App\Http\Resources\ArticleResource;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function show(Request $request, Category $category): Response
    {
        $articles = $category->publishedArticles()
            ->with(['author', 'category', 'tags'])
            ->withCount('allComments')
            ->latest('published_at')
            ->paginate(15)
            ->withQueryString();

        $categories = Category::withCount(['publishedArticles'])->orderBy('name')->get();

        return Inertia::render('Articles/Index', [
            'articles'        => ArticleResource::collection($articles),
            'categories'      => $categories,
            'currentCategory' => $category,
            'breaking'        => collect(),
            'filters'         => [],
        ]);
    }
}
