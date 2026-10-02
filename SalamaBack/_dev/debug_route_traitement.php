<?php

/** Quelle route Laravel associe-t-il réellement à ces appels ? */
require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

$calls = [
    ['GET', '/api/traitements/3'],
    ['GET', '/api/traitements/3/signes-vitaux'],
    ['POST', '/api/traitements/3/signes-vitaux'],
    ['PUT', '/api/traitements/3/signes-vitaux/5'],
    ['DELETE', '/api/traitements/3/signes-vitaux/5'],
];

foreach ($calls as [$methode, $uri]) {
    $request = Request::create($uri, $methode);
    try {
        $route = Route::getRoutes()->match($request);
        printf("%-7s %-40s -> %s [%s]\n", $methode, $uri, $route->getActionName(), implode(', ', $route->gatherMiddleware()));
    } catch (\Throwable $e) {
        printf("%-7s %-40s -> ERREUR %s\n", $methode, $uri, $e->getMessage());
    }
}