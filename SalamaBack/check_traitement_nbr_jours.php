<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
$columns = Illuminate\Support\Facades\DB::select('SHOW COLUMNS FROM traitements');
$count = App\Models\TraitementLigne::whereNotNull('nbr_jours')->count();
$sample = App\Models\TraitementLigne::whereNotNull('nbr_jours')->first();
$out = [
    'count' => $count,
    'sample' => $sample ? $sample->toArray() : null,
];
echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
