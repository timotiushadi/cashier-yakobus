<?php

namespace App\Providers;

use Carbon\Carbon;
use App\Models\User;
use App\Models\Permission;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        config(['app.timezone' => 'Asia/Jakarta']);
        date_default_timezone_set('Asia/Jakarta');
        Carbon::setLocale(config('app.locale'));

        // Gate::define('viewPulse', function (User $user) {
        //     return $user->isAdmin();
        // });

        try {
            foreach (Permission::pluck('title') as $permission) {
                Gate::define($permission, function ($user) use ($permission) {
                    return $user->role()->whereHas('permission', function ($q) use ($permission) {
                        $q->where('title', $permission);
                    })->count() > 0;
                });
            }
        } catch (\Exception $e) {
            Log::error('registerUserAccessToGates: Database not found or not yet migrated. Ignoring user permissions while booting app.');
        }
    }
}
