<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * The path to the "home" route for your application.
     *
     * Typically, users are redirected here after authentication.
     *
     * @var string
     */
    public const HOME = '/dashboard';

    /**
     * Define your route model bindings, pattern filters, and other route configuration.
     */
    public function boot(): void
    {
        $this->configureRateLimiting();

        $this->routes(function () {
            // 'web' (not 'api') because 'auth' needs the session to have
            // been started to recognize the same cookie every Inertia page
            // already relies on - the 'api' group has no session
            // middleware, so auth would see every request as a guest.
            // 'throttle:api' keeps the rate limiting the 'api' group used
            // to provide. See docs/BUG_REPORT.md bug #1 for why this isn't
            // auth:sanctum (Sanctum's SPA stateful middleware isn't enabled
            // in this app, so it would reject every request instead).
            Route::middleware(['web', 'auth', 'throttle:api'])
                ->prefix('api')
                ->group(base_path('routes/api.php'));

            Route::middleware('web')
                ->group(base_path('routes/web.php'));
        });
    }

    /**
     * Configure the rate limiters for the application.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });
    }
}
