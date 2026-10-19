<?php
require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
foreach (['materiel','materiels','materiel_composants','medicines','patients','personnel'] as $t) {
  echo "== $t : ".(Schema::hasTable($t)?'EXISTS':'MISSING')."\n";
  if (Schema::hasTable($t)) {
    $cols = Schema::getColumnListing($t);
    echo "   cols: ".implode(',', $cols)."\n";
    echo "   count: ".DB::table($t)->count()."\n";
  }
}
