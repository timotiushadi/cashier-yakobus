<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthGates
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // get all user by session browser
        $user = \Auth::user();

        // checking validation middleware
        // system on or not
        // user active or not
        if (!app()->runningInConsole() && $user) {
            // Cache roles and permissions to reduce query overhead
            $permissionsArray = Cache::rememberForever('permissions', function () {
                $roles = Role::with('permission')->get();
                $permissions = [];

                foreach ($roles as $role) {
                    foreach ($role->permission as $permission) {
                        $permissions[$permission->title][] = $role->id;
                    }
                }
                return $permissions;
            });

            // Define gates dynamically for the current user
            foreach ($permissionsArray as $title => $roles) {
                Gate::define($title, function ($user) use ($roles) {
                    return count(array_intersect($user->role->pluck('id')->toArray(), $roles)) > 0;
                });
            }
        }

        return $next($request);
    }
}
