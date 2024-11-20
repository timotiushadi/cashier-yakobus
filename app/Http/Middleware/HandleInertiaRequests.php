<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user()?->load('role'),
                'can' => $request->user()?->loadMissing('role.permission')
                    ->role->flatMap(function ($role) {
                        return $role->permission;
                    })->map(function ($permission) {
                        return [$permission['title'] => auth()->user()->can($permission['title'])];
                    })->collapse()->all(),
                'token' => $request->session()->get('authToken'),
            ]
        ];
    }
}
