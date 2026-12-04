<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

$app = Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        if (isset($_ENV['VERCEL']) || isset($_SERVER['VERCEL'])) {
            $exceptions->report(function (Throwable $e): bool {
                $msg = preg_replace('/:\/\/[^@\s]+@/', '://***@', $e->getMessage()) ?? $e->getMessage();
                error_log('LARAVEL_ERR: '.$e::class.' | '.$msg.' @ '.basename($e->getFile()).':'.$e->getLine());

                return false;
            });
        }
    })->create();

if (isset($_ENV['VERCEL']) || isset($_SERVER['VERCEL'])) {
    $app->useStoragePath('/tmp/storage');
}

return $app;
