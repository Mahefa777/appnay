<?php
require __DIR__."/vendor/autoload.php";
$app = require_once __DIR__."/bootstrap/app.php";
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$p = App\Models\Patient::withoutGlobalScope('etablissement')->first();
if ($p) {
    $p->etablissement_id = 999;
    $p->save();
}

$personnel = App\Models\Personnel::whereNotNull("etablissement_id")->where('etablissement_id', '!=', 999)->first();
auth()->setUser($personnel);

$c1 = App\Models\Patient::count();
$c2 = App\Models\Patient::withoutGlobalScope("etablissement")->count();

echo "Filtered: $c1, Total: $c2\n";

// reset
if ($p && $personnel) {
    $p->etablissement_id = $personnel->etablissement_id;
    $p->save();
}
