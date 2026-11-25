<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->remove(\Illuminate\Http\Middleware\HandleCors::class);

        $middleware->api(prepend: [
            \App\Http\Middleware\CorsMiddleware::class,
            \App\Http\Middleware\CheckMaintenanceMode::class,
        ]);
        
        // Enregistrer les middleware personnalisés
        $middleware->alias([
            'jwt' => \App\Http\Middleware\JwtMiddleware::class,
            'role' => \App\Http\Middleware\RoleMiddleware::class,
            'permission' => \App\Http\Middleware\PermissionMiddleware::class,
            'personnel' => \App\Http\Middleware\AuthenticatePersonnel::class,
            'etablissement' => \App\Http\Middleware\CheckEtablissementToken::class,
            'personnel-role' => \App\Http\Middleware\CheckPersonnelRole::class,
            'subscription' => \App\Http\Middleware\CheckSubscription::class,
            'limits' => \App\Http\Middleware\CheckLimits::class,
            'module' => \App\Http\Middleware\CheckModuleAccess::class,
            'etablissement-auth' => \App\Http\Middleware\AuthenticateEtablissement::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
