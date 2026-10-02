<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

foreach (['etablissements', 'patients', 'personnel'] as $t) {
    echo '== ' . $t . ' ==' . PHP_EOL;
    echo implode(',', Illuminate\Support\Facades\Schema::getColumnListing($t)) . PHP_EOL . PHP_EOL;
}
