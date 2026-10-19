<?php
// Comprehensive API QA - run from SalamaBack
require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\Http;

function req($method, $url, $data = [], $headers = []) {
    $hdrs = array_merge(['Accept' => 'application/json'], $headers);
    try {
        $r = Http::withHeaders($hdrs)->timeout(15)->$method($url, $data);
        $body = $r->body();
        // Clean BOM
        $body = preg_replace('/^\x{FEFF}/u', '', $body);
        echo "[$method $url] => {$r->status()} | " . substr($body, 0, 220) . PHP_EOL;
        return $r;
    } catch (\Throwable $e) {
        echo "[$method $url] => ERROR: " . $e->getMessage() . PHP_EOL;
        return null;
    }
}

$api = 'http://127.0.0.1:8000/api';

// Login as personnel with a token
$users = \App\Models\User::where('is_active', 1)->first();
if ($users) {
    $token = $users->createToken('qa-'.uniqid())->plainTextToken;
    $auth = ['Authorization' => 'Bearer '.$token];
    echo "Logged in user: {$users->email} (id {$users->id})\n";
} else {
    echo "No active users found!\n";
    $auth = [];
}

echo "=== 1. Members ===" . PHP_EOL;
req('GET', $api.'/personnel', [], $auth);

echo "=== 2. Doctor ===" . PHP_EOL;
req('GET', $api.'/doctors', [], $auth);

echo "=== 3. Patients (list) ===" . PHP_EOL;
req('GET', $api.'/patients?per_page=3', [], $auth);

echo "=== 4. Patient detail ===" . PHP_EOL;
$patients = \App\Models\Patient::where('is_active', 1)->first();
if ($patients) {
    req('GET', $api.'/patients/'.$patients->id, [], $auth);
}

echo "=== 5. Consultations (list) ===" . PHP_EOL;
req('GET', $api.'/consultations?per_page=2', [], $auth);

echo "=== 6. Consultation details ===" . PHP_EOL;
$cons = \App\Models\Consultation::where('is_active', 1)->first();
if ($cons) {
    req('GET', $api.'/consultations/'.$cons->id, [], $auth);
}

echo "=== 7. Appointments ===" . PHP_EOL;
req('GET', $api.'/appointments?per_page=2', [], $auth);

echo "=== 8. Staff ===" . PHP_EOL;
req('GET', $api.'/staff?per_page=3', [], $auth);

echo "=== 9. Medicines (list) ===" . PHP_EOL;
req('GET', $api.'/medicines?per_page=3', [], $auth);

echo "=== 10. Medicine stock alerts ===" . PHP_EOL;
req('GET', $api.'/medicines/stock-alerts', [], $auth);

echo "=== 11. Statistics ===" . PHP_EOL;
req('GET', $api.'/statistics', [], $auth);

echo "=== 12. Inventory (list) ===" . PHP_EOL;
req('GET', $api.'/inventory?per_page=3', [], $auth);

echo "=== 13. Pharmacy (list) ===" . PHP_EOL;
req('GET', $api.'/pharmacies?per_page=3', [], $auth);

echo "=== 14. Waiting queue ===" . PHP_EOL;
req('GET', $api.'/waiting-queues?per_page=3', [], $auth);

echo "=== 15. Traitements (list) ===" . PHP_EOL;
req('GET', $api.'/traitements?per_page=3', [], $auth);

echo "=== 16. Registre pf ===" . PHP_EOL;
req('GET', $api.'/registre-pf?per_page=3', [], $auth);

echo "=== 17. Analyses ===" . PHP_EOL;
req('GET', $api.'/analyses?per_page=3', [], $auth);

echo "=== 18. Measles ===" . PHP_EOL;
req('GET', $api.'/registre-cpn-echo-pf?per_page=3', [], $auth);

echo "=== 19. Vaccination ===" . PHP_EOL;
req('GET', $api.'/vaccinations?per_page=3', [], $auth);

echo "=== 20. Materiel (list) ===" . PHP_EOL;
req('GET', $api.'/materiel?per_page=3', [], $auth);

echo "=== 21. Materiel categories ===" . PHP_EOL;
req('GET', $api.'/materiel/categories', [], $auth);

echo "=== 22. Materiel stats ===" . PHP_EOL;
req('GET', $api.'/materiel/statistiques', [], $auth);

echo "=== 23. Payments ===" . PHP_EOL;
req('GET', $api.'/payments?per_page=3', [], $auth);

echo "=== 24. Invoices ===" . PHP_EOL;
req('GET', $api.'/invoices?per_page=2', [], $auth);

echo "=== 25. Rdv ===" . PHP_EOL;
req('GET', $api.'/rdvs?per_page=3', [], $auth);

echo "=== 26. Financial audit ===" . PHP_EOL;
req('GET', $api.'/financial-audit?per_page=2', [], $auth);

echo "=== 27. Settings ===" . PHP_EOL;
req('GET', $api.'/settings', [], $auth);

echo "=== 28. Users (admin) ===" . PHP_EOL;
req('GET', $api.'/admin/utilisateurs?per_page=3', [], $auth);

echo "=== 29. Plans ===" . PHP_EOL;
req('GET', $api.'/admin/subscriptions/plans', [], $auth);

echo "=== 30. Subscriptions (my) ===" . PHP_EOL;
req('GET', $api.'/subscription/current', [], $auth);

echo "=== 31. Consultation by date ===" . PHP_EOL;
req('GET', $api.'/consultations/by-date', ['debut'=>'2026-01-01','fin'=>'2026-12-31'], $auth);

echo "=== 32. Patients statistics ===" . PHP_EOL;
req('GET', $api.'/patients/statistics', [], $auth);

echo "=== 33. Search patients ===" . PHP_EOL;
req('GET', $api.'/patients/search', ['query'=>'%', 'per_page'=>3], $auth);

echo "=== 34. Login personnel (test auth) ===" . PHP_EOL;
req('POST', $api.'/auth/login', ['email'=>'andrana@salama.mg','password'=>'test']);

echo "=== 35. Etablissement login ===" . PHP_EOL;
req('POST', $api.'/auth/etablissement/login', ['email'=>'andrana@salama.mg','password'=>'test']);
