<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        // ── CaseNN rate limiters ───────────────────────────────────────────────
        // Defined here rather than in bootstrap/app.php so that the facade
        // root is guaranteed to be available.

        RateLimiter::for('public', function (Request $request) {
            return $request->user()
                ? Limit::perMinute(300)->by($request->user()->id)
                : Limit::perMinute(120)->by($request->ip());
        });

        RateLimiter::for('authenticated', function (Request $request) {
            return Limit::perMinute(200)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('comments', function (Request $request) {
            // Hard ceiling: 10 comments per minute per user
            return Limit::perMinute(10)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('writes', function (Request $request) {
            // Article creation/update: 30 mutations per minute
            return Limit::perMinute(30)->by($request->user()?->id ?: $request->ip());
        });
    }
}
