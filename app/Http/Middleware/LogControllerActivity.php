<?php

namespace App\Http\Middleware;

use App\Support\ControllerActionCatalog;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

/**
 * Logs every controller action that gets dispatched (route, controller@method,
 * its documented purpose, who called it, how long it took, and the outcome)
 * to a dedicated "controller_activity" channel, so the whole app stays
 * observable without hunting through scattered, inconsistent Log:: calls
 * inside individual controllers.
 */
class LogControllerActivity
{
    /**
     * Request fields never written to the log, even redacted-looking ones.
     */
    protected array $hidden = [
        'password',
        'password_confirmation',
        'current_password',
        'token',
        '_token',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $start = microtime(true);

        $response = $next($request);

        $route = $request->route();

        if (!$route) {
            // No route matched (e.g. a 404) - nothing controller-side to log.
            return $response;
        }

        $action = $route->getActionName();
        $user = $request->user();

        Log::channel('controller_activity')->info($action, [
            'route' => $route->getName() ?? '(unnamed)',
            'purpose' => ControllerActionCatalog::purpose($action),
            'method' => $request->method(),
            'path' => $request->path(),
            'user' => $user ? "{$user->id}:{$user->name}" : 'guest',
            'status' => $response->getStatusCode(),
            'duration_ms' => round((microtime(true) - $start) * 1000, 2),
            'input' => $request->except($this->hidden),
        ]);

        return $response;
    }
}
