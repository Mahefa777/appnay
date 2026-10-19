<?php
// Full QA bootstrap (run from SalamaBack)
require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Http\Client\Request;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

function get($url, $extra = []) {
    $hdrs = array_merge(['Accept' => 'application/json'], $extra);
    try {
        $r = Http::withHeaders($hdrs)->get($url);
        echo "GET $url => {$r->status()} | {$r->body()}".PHP_EOL;
        return $r;
    } catch (\Throwable $e) {
        echo "GET $url => ERROR: ".$e->getMessage().PHP_EOL;
        return null;
    }
}
function post($url, $data = [], $extra = []) {
    $hdrs = array_merge(['Accept' => 'application/json'], $extra);
    try {
        $r = Http::withHeaders($hdrs)->post($url, $data);
        echo "POST $url => {$r->status()} | {$r->body()}".PHP_EOL;
        return $r;
    } catch (\Throwable $e) {
        echo "POST $url => ERROR: ".$e->getMessage().PHP_EOL;
        return null;
    }
}

$api = 'http://127.0.0.1:8000/api';
echo "=== HEALTH: etablissement modules ===".PHP_EOL;
get($api.'/etablissement/modules');
echo "=== HEALTH: etablissement verify-token ===".PHP_EOL;
get($api.'/etablissement/verify-token');
echo "=== HEALTH: subscription current ===".PHP_EOL;
get($api.'/subscription/current');
echo "=== HEALTH: auth user (personnel token required) ===".PHP_EOL;
$getToken = function() {
    $t = \App\Models\Personnel::where('is_active',1)->value('api_token');
    if (!$t) { $t = \App\Models\Utilisateur::where('is_active',1)->value('api_token'); }
    return $t;
};
$bt = $getToken();
echo "token fetched: ".($bt?'YES':'NO').PHP_EOL;
if ($bt) { get($api.'/auth/user', ['Authorization' => 'Bearer '.$bt]); }
echo "=== PATIENTS ===".PHP_EOL;
get($api.'/patients');
echo "=== PATIENT count ===".PHP_EOL;
get($api.'/patients?per_page=1');
echo "=== DOCTORS ===".PHP_EOL;
get($api.'/doctors');
echo "=== MEDICINES ===".PHP_EOL;
get($api.'/medicines?per_page=1');
echo "=== MEDICINE stock alerts ===".PHP_EOL;
get($api.'/medicines/stock-alerts');
echo "=== MATERIEL ===".PHP_EOL;
get($api.'/materiel');
echo "=== MATERIEL categories ===".PHP_EOL;
get($api.'/materiel/categories');
echo "=== MATERIEL statistiques ===".PHP_EOL;
get($api.'/materiel/statistiques');
echo "=== INVENTORY ===".PHP_EOL;
get($api.'/inventory');
echo "=== RDS ===".PHP_EOL;
get($api.'/rdvs');
echo "=== WAITING QUEUE ===".PHP_EOL;
get($api.'/waiting-queues');
echo "=== CONSULTATIONS ===".PHP_EOL;
get($api.'/consultations?per_page=1');
echo "=== LOGIN ETABLISSEMENT (public) ===".PHP_EOL;
post($api.'/auth/login', ['email'=>'andrana@salama.mg','password'=>'test']);
echo "=== REGER PREFINIE ===".PHP_EOL;
post($api.'/auth/etablissement/login', ['email'=>'andrana@salama.mg','password'=>'test']);
echo "=== PHARMACIES ===".PHP_EOL;
get($api.'/pharmacies');
echo "=== PAYMENTS ===".PHP_EOL;
get($api.'/payments');
