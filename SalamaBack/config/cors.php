<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie', 'up'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => array_values(array_unique(array_map('trim', explode(',', env(
        'CORS_ALLOWED_ORIGINS',
        'https://salama-medical.vercel.app,http://localhost:5173,http://localhost:3000,http://localhost:3001,http://127.0.0.1:5173,http://127.0.0.1:3000,http://127.0.0.1:3001,https://appnay.vercel.app'
    ))))),

    'allowed_origins_patterns' => [
        '#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#',
    ],

    'allowed_headers' => [
        'Content-Type',
        'Authorization',
        'Accept',
        'Origin',
        'X-Requested-With',
        'X-CSRF-TOKEN',
        'X-XSRF-TOKEN',
        'X-Etablissement-Token',
        'X-Etablissement-Id',
        'X-Personnel-Token',
    ],

    'exposed_headers' => [],

    'max_age' => 3600,

    // La connexion utilise des tokens Bearer, pas des cookies de session.
    'supports_credentials' => false,
];
