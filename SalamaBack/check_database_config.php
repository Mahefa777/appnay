<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== VÉRIFICATION DE LA CONFIGURATION BASE DE DONNÉES ===\n\n";

try {
    // 1. Vérifier la configuration actuelle
    echo "1. CONFIGURATION ACTUELLE:\n";
    echo "DB_CONNECTION: " . env('DB_CONNECTION', 'sqlite') . "\n";
    echo "DB_HOST: " . env('DB_HOST', '127.0.0.1') . "\n";
    echo "DB_PORT: " . env('DB_PORT', '3306') . "\n";
    echo "DB_DATABASE: " . env('DB_DATABASE', 'laravel') . "\n";
    echo "DB_USERNAME: " . env('DB_USERNAME', 'root') . "\n";
    echo "DB_PASSWORD: " . (env('DB_PASSWORD') ? '[SET]' : '[EMPTY]') . "\n\n";

    // 2. Vérifier la connexion utilisée par Laravel
    echo "2. CONNEXION LARAVEL ACTUELLE:\n";
    echo "Connection par défaut: " . config('database.default') . "\n";
    echo "Base de données actuelle: " . DB::connection()->getDatabaseName() . "\n";
    echo "Driver: " . DB::connection()->getDriverName() . "\n\n";

    // 3. Tester la connexion MySQL
    echo "3. TEST DE CONNEXION MYSQL:\n";
    try {
        $mysqlConnection = DB::connection('mysql');
        $mysqlConnection->getPdo();
        echo "✅ Connexion MySQL réussie\n";
        echo "Base MySQL: " . $mysqlConnection->getDatabaseName() . "\n";
        
        // Vérifier si la table consultations existe dans MySQL
        $tables = $mysqlConnection->select("SHOW TABLES LIKE 'consultations'");
        if (!empty($tables)) {
            echo "✅ Table 'consultations' existe dans MySQL\n";
            
            // Vérifier les colonnes
            $columns = $mysqlConnection->select("SHOW COLUMNS FROM consultations");
            echo "Colonnes dans MySQL consultations:\n";
            foreach ($columns as $column) {
                echo "- " . $column->Field . " (" . $column->Type . ")\n";
            }
        } else {
            echo "❌ Table 'consultations' n'existe pas dans MySQL\n";
        }
    } catch (\Exception $e) {
        echo "❌ Erreur de connexion MySQL: " . $e->getMessage() . "\n";
    }

    echo "\n4. TEST DE CONNEXION SQLITE:\n";
    try {
        $sqliteConnection = DB::connection('sqlite');
        $sqliteConnection->getPdo();
        echo "✅ Connexion SQLite réussie\n";
        echo "Base SQLite: " . $sqliteConnection->getDatabaseName() . "\n";
        
        // Vérifier les consultations dans SQLite
        $sqliteCount = $sqliteConnection->table('consultations')->count();
        echo "Nombre de consultations dans SQLite: " . $sqliteCount . "\n";
        
        if ($sqliteCount > 0) {
            echo "Dernières consultations SQLite:\n";
            $recent = $sqliteConnection->table('consultations')->latest()->limit(3)->get();
            foreach ($recent as $consultation) {
                echo "- ID: " . $consultation->id . " | " . $consultation->nom . " " . $consultation->prenom . "\n";
            }
        }
    } catch (\Exception $e) {
        echo "❌ Erreur de connexion SQLite: " . $e->getMessage() . "\n";
    }

    echo "\n5. RECOMMANDATION:\n";
    if (env('DB_CONNECTION') !== 'mysql') {
        echo "❌ Votre .env utilise actuellement: " . env('DB_CONNECTION') . "\n";
        echo "🔧 Pour utiliser MySQL, modifiez votre .env:\n";
        echo "   DB_CONNECTION=mysql\n";
        echo "   DB_HOST=127.0.0.1\n";
        echo "   DB_PORT=3306\n";
        echo "   DB_DATABASE=centre_medical_salama\n";
        echo "   DB_USERNAME=root\n";
        echo "   DB_PASSWORD=\n";
    } else {
        echo "✅ Votre .env est configuré pour MySQL\n";
    }

} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
