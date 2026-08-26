<?php

namespace App\Exceptions;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * A list of exception types with their corresponding custom log levels.
     *
     * @var array<class-string<\Throwable>, \Psr\Log\LogLevel::*>
     */
    protected $levels = [
        //
    ];

    /**
     * A list of the exception types that are not reported.
     *
     * @var array<int, class-string<\Throwable>>
     */
    protected $dontReport = [
        //
    ];

    /**
     * A list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }

    /**
     * Render a friendly Inertia page for permission-denied requests instead
     * of Laravel's blank default 403 view (the "can:" route middleware
     * throws AuthorizationException for a missing permission).
     */
    public function render($request, Throwable $e)
    {
        if ($e instanceof AuthorizationException && !$request->expectsJson()) {
            return Inertia::render('Errors/403', [
                'message' => $e->getMessage() ?: 'Anda tidak memiliki izin untuk mengakses halaman ini.',
            ])->toResponse($request)->setStatusCode(403);
        }

        return parent::render($request, $e);
    }
}
