<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
$d = App\Models\TraitementPatient::with('traitements')->first();
echo json_encode($d ? $d->toArray() : null, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
