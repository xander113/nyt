<?php

use App\Models\Article;
use Illuminate\Support\Facades\Broadcast;

// Public channels – no auth needed
Broadcast::channel('news', fn () => true);
Broadcast::channel('breaking-news', fn () => true);
Broadcast::channel('category.{categoryId}', fn ($user, $categoryId) => true);
Broadcast::channel('article.{articleId}', fn ($user, $articleId) => true);
