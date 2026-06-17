<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
use Illuminate\Support\Facades\DB;
use App\Models\TraitementLigne;
$columns = DB::select('SHOW COLUMNS FROM traitements');
$sample = TraitementLigne::first();
$out = [
    'columns' => $columns,
    'sample' => $sample ? $sample->toArray() : null,
];
echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
