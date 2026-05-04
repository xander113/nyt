<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\JournalistController;
use Illuminate\Support\Facades\Route;

// ─── Public routes ────────────────────────────────────────────────────────────

Route::middleware(['throttle:public'])->group(function () {
    Route::get('/', [ArticleController::class, 'home'])->name('home');
    Route::get('/articles', [ArticleController::class, 'index'])->name('articles.index');
    Route::get('/articles/{article:slug}', [ArticleController::class, 'show'])->name('articles.show');
    Route::get('/category/{category:slug}', [CategoryController::class, 'show'])->name('categories.show');
});

// ─── Authenticated routes ──────────────────────────────────────────────────────

Route::middleware(['auth', 'throttle:authenticated'])->group(function () {
    // Comments
    Route::post('/articles/{article:slug}/comments', [CommentController::class, 'store'])
        ->name('comments.store')
        ->middleware('throttle:comments');

    Route::delete('/comments/{comment}', [CommentController::class, 'destroy'])
        ->name('comments.destroy');

    // Article write routes (journalist + admin)
    Route::middleware(['throttle:writes'])->group(function () {
        Route::get('/articles/create', [ArticleController::class, 'create'])->name('articles.create');
        Route::post('/articles', [ArticleController::class, 'store'])->name('articles.store');
        Route::get('/articles/{article:slug}/edit', [ArticleController::class, 'edit'])->name('articles.edit');
        Route::put('/articles/{article:slug}', [ArticleController::class, 'update'])->name('articles.update');
        Route::delete('/articles/{article:slug}', [ArticleController::class, 'destroy'])->name('articles.destroy');
    });

    // Journalist dashboard
    Route::get('/journalist', [JournalistController::class, 'dashboard'])->name('journalist.dashboard');
});

// ─── Admin routes ─────────────────────────────────────────────────────────────

Route::middleware(['auth', 'throttle:authenticated'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::patch('/users/{user}/role', [AdminController::class, 'updateUserRole'])->name('users.role');
    Route::get('/articles', [AdminController::class, 'articles'])->name('articles');
    Route::delete('/articles/{article}', [AdminController::class, 'deleteArticle'])->name('articles.delete');
    Route::patch('/comments/{comment}/approve', [CommentController::class, 'approve'])->name('comments.approve');
});

// Route::get('/about-us', [App\Http\Controllers\Controller::class, 'about']);

// Route::get('/contact', [App\Http\Controllers\Controller::class, 'contact']);

Route::get('/home', [App\Http\Controllers\AuthController::class, 'index'])->name("home");

Route::get('/login', [App\Http\Controllers\Auth\AuthenticatedSessionController::class, 'create'])->name("login");

Route::get('/register', [App\Http\Controllers\Auth\RegisteredUserController::class, 'create'])->name("register");

Route::post('/auth/login', [App\Http\Controllers\SessionController::class, 'loginRequest'])->name("loginRequest");

Route::post('/auth/register', [App\Http\Controllers\SessionController::class, 'registerRequest'])->name("registerRequest");

Route::get('/api/logout', [App\Http\Controllers\AuthController::class, 'logout'])->name("logoutRequest");

// 404 error || KEEP AT BOTTOM!!

Route::any('{catchall}', [App\Http\Controllers\Controller::class, 'efof'])->where('catchall', '.*');