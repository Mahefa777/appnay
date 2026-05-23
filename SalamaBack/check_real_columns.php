<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== VÉRIFICATION COMPLÈTE DES COLONNES MYSQL ===\n\n";

try {
    // 1. Obtenir toutes les colonnes de la table consultations
    echo "1. COLONNES COMPLÈTES DE LA TABLE CONSULTATIONS:\n";
    $columns = DB::select("SHOW COLUMNS FROM consultations");
    
    $allColumns = [];
    foreach ($columns as $column) {
        $allColumns[] = $column->Field;
        echo "- " . $column->Field . " (" . $column->Type . ")\n";
    }
    
    // 2. Vérifier les champs médicaux spécifiques
    echo "\n2. VÉRIFICATION DES CHAMPS MÉDICAUX SPÉCIFIQUES:\n";
    $medicalFields = ['glycemie', 'tdr', 'traitement_recu', 'antecedents_medicaux'];
    
    foreach ($medicalFields as $field) {
        if (in_array($field, $allColumns)) {
            echo "✅ $field: EXISTE\n";
            
            // Vérifier les données dans ce champ
            $data = DB::table('consultations')->whereNotNull($field)->limit(3)->get([$field, 'id', 'nom', 'prenom']);
            if ($data->isNotEmpty()) {
                echo "   Données exemples:\n";
                foreach ($data as $row) {
                    echo "   ID {$row->id} ({$row->nom} {$row->prenom}): " . substr($row->$field, 0, 50) . "...\n";
                }
            } else {
                echo "   ❌ Aucune donnée dans ce champ\n";
            }
        } else {
            echo "❌ $field: MANQUE\n";
        }
    }
    
    // 3. Vérifier la structure exacte du modèle
    echo "\n3. STRUCTURE DU MODÈLE CONSULTATION:\n";
    $model = new \App\Models\Consultation();
    $fillable = $model->getFillable();
    
    echo "Champs fillables du modèle:\n";
    foreach ($fillable as $field) {
        $exists = in_array($field, $allColumns) ? "✅" : "❌";
        echo "$exists $field\n";
    }
    
    // 4. Tester une requête directe avec les champs médicaux
    echo "\n4. TEST DE REQUÊTE DIRECTE:\n";
    $testQuery = DB::table('consultations')
        ->select(['id', 'nom', 'prenom', 'glycemie', 'tdr', 'traitement_recu', 'antecedents_medicaux'])
        ->limit(2)
        ->get();
    
    if ($testQuery->isNotEmpty()) {
        echo "✅ Requête directe réussie:\n";
        foreach ($testQuery as $row) {
            echo "ID: {$row->id} - {$row->nom} {$row->prenom}\n";
            echo "  Glycémie: " . ($row->glycemie ?? 'NULL') . "\n";
            echo "  TDR: " . ($row->tdr ?? 'NULL') . "\n";
            echo "  Traitement reçu: " . ($row->traitement_recu ?? 'NULL') . "\n";
            echo "  Antécédents: " . ($row->antecedents_medicaux ?? 'NULL') . "\n";
            echo "---\n";
        }
    } else {
        echo "❌ Requête directe échouée ou aucune donnée\n";
    }
    
    // 5. Vérifier via le modèle Eloquent
    echo "\n5. TEST VIA MODÈLE ELOQUENT:\n";
    $eloquentTest = \App\Models\Consultation::select(['id', 'nom', 'prenom', 'glycemie', 'tdr', 'traitement_recu', 'antecedents_medicaux'])
        ->limit(2)
        ->get();
    
    if ($eloquentTest->isNotEmpty()) {
        echo "✅ Modèle Eloquent réussi:\n";
        foreach ($eloquentTest as $consultation) {
            echo "ID: {$consultation->id} - {$consultation->nom} {$consultation->prenom}\n";
            echo "  Glycémie: " . ($consultation->glycemie ?? 'NULL') . "\n";
            echo "  TDR: " . ($consultation->tdr ?? 'NULL') . "\n";
            echo "  Traitement reçu: " . ($consultation->traitement_recu ?? 'NULL') . "\n";
            echo "  Antécédents: " . ($consultation->antecedents_medicaux ?? 'NULL') . "\n";
            echo "---\n";
        }
    } else {
        echo "❌ Modèle Eloquent échoué ou aucune donnée\n";
    }
    
    // 6. Diagnostic final
    echo "\n6. DIAGNOSTIC FINAL:\n";
    $missingFields = array_diff($medicalFields, $allColumns);
    
    if (!empty($missingFields)) {
        echo "❌ Champs manquants dans la base: " . implode(', ', $missingFields) . "\n";
        echo "🔧 Solution: Ajouter ces champs via une migration\n";
    } else {
        echo "✅ Tous les champs médicaux existent dans la base\n";
        echo "🔍 Le problème vient probablement du frontend ou des données\n";
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
