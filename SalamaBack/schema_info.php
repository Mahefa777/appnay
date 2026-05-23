<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;

echo "Consultations columns:\n";
print_r(Schema::getColumnListing('consultations'));
echo "\nPatients columns:\n";
print_r(Schema::getColumnListing('patients'));
