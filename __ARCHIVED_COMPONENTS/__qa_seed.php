<?php
require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
foreach (['etablissements','personnel','users','subscriptions'] as $t) {
  echo "== $t cols: ".implode(',', Schema::getColumnListing($t))."\n";
}
echo "--- etablissements ---\n";
foreach (DB::table('etablissements')->limit(10)->get() as $e) { echo json_encode($e, JSON_UNESCAPED_UNICODE)."\n"; }
echo "--- personnel sample ---\n";
foreach (DB::table('personnel')->limit(15)->get() as $p) { $a=(array)$p; unset($a['password']); echo json_encode($a, JSON_UNESCAPED_UNICODE)."\n"; }
echo "--- users ---\n";
foreach (DB::table('users')->limit(10)->get() as $u) { $a=(array)$u; unset($a['password']); echo json_encode($a, JSON_UNESCAPED_UNICODE)."\n"; }
echo "--- subscriptions ---\n";
foreach (DB::table('subscriptions')->limit(15)->get() as $s) { echo json_encode($s, JSON_UNESCAPED_UNICODE)."\n"; }
