<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Liste des index à garantir : colonne => colonnes indexées.
     * Déclarée une seule fois pour up() et down().
     */
    private array $indexes = [
        'consultations' => [
            'idx_patient_date'     => 'patient_id, created_at',
            'idx_doctor_date'      => 'doctor_id, created_at',
            'idx_date'             => 'created_at',
            'idx_statut'           => 'statut',
            'idx_statut_paiement'  => 'statut_paiement',
            'idx_etablissement'    => 'etablissement_id',
            'idx_created_at'       => 'created_at',
        ],
        'patients' => [
            'idx_etablissement'    => 'etablissement_id',
            'idx_phone'            => 'phone',
            'idx_name'             => 'name',
            'idx_urgence'          => 'urgence',
            'idx_created_at'       => 'created_at',
            'idx_sexe'             => 'gender',
        ],
        'rdvs' => [
            'idx_date_rdv'         => 'date_rdv',
            'idx_statut'           => 'statut',
            'idx_patient_date'     => 'id_patient, date_rdv',
            'idx_utilisateur_date' => 'id_utilisateur, date_rdv',
        ],
        'traitements_patients' => [
            'idx_etablissement'    => 'etablissement_id',
        ],
        'traitements' => [
            'idx_traitement_patient' => 'traitement_patient_id',
            'idx_etablissement'    => 'etablissement_id',
        ],
        'materiel_composant' => [
            'idx_materiel_id'      => 'materiel_id',
        ],
        'analyses_registre_examens' => [
            'idx_analyse_registre_id' => 'analyse_registre_id',
        ],
        'registre_pf' => [
            'idx_rdv'              => 'rdv',
            'idx_etablissement'    => 'etablissement_id',
            'idx_date_registre'    => 'date_registre',
        ],
        'medicines' => [
            'idx_etablissement'    => 'etablissement_id',
            'idx_category'         => 'category',
            'idx_stock_alert'      => 'quantite, seuil_alerte',
        ],
        'personnel' => [
            'idx_etablissement'    => 'etablissement_id',
        ],
        'users' => [
            'idx_etablissement'    => 'etablissement_id',
        ],
        'appointments' => [
            'idx_appointment_date' => 'appointment_date',
            'idx_doctor_date'      => 'doctor_id, appointment_date',
            'idx_patient_date'     => 'patient_id, appointment_date',
        ],
        'vital_signs' => [
            'idx_patient_measured' => 'patient_id, measured_at',
        ],
        'invoices' => [
            'idx_patient_date'     => 'patient_id, invoice_date',
        ],
        'payments' => [
            'idx_patient_date'     => 'patient_id, payment_date',
        ],
    ];

    /**
     * Nom d'index à utiliser.
     *
     * Sur MySQL, les noms d'index sont uniques par table : `idx_etablissement`
     * peut exister sur `consultations`, `patients`, etc. SQLite partage un
     * namespace unique pour toute la base : le même nom échoue avec
     * « index idx_etablissement already exists ». On suffixe donc par la table
     * sur SQLite, sans changer les noms MySQL (base de production déjà indexée).
     */
    private function indexName(string $table, string $index): string
    {
        if (DB::getDriverName() === 'sqlite') {
            return "{$table}_{$index}";
        }

        return $index;
    }

    /**
     * Noms d'index déjà présents sur une table (portable MySQL / SQLite).
     *
     * @return string[]
     */
    private function existingIndexes(string $table): array
    {
        if (!Schema::hasTable($table)) {
            return [];
        }

        return collect(Schema::getIndexes($table))->pluck('name')->all();
    }

    /**
     * Ajoute l'index uniquement s'il manque, si la table existe et si toutes
     * les colonnes indexées existent aussi.
     *
     * L'ancienne implémentation interrogait `information_schema` et exécutait
     * du SQL MySQL brut : sur SQLite (base des tests) la migration plantait.
     */
    private function addIndexIfNotExists(string $table, string $index, string $columns): void
    {
        if (!Schema::hasTable($table)) {
            return;
        }

        $name = $this->indexName($table, $index);

        if (in_array($name, $this->existingIndexes($table), true)) {
            return;
        }

        $cols = array_values(array_filter(array_map('trim', explode(',', $columns))));
        foreach ($cols as $col) {
            if (!Schema::hasColumn($table, $col)) {
                return; // colonne absente de ce schéma : index non applicable
            }
        }

        // Blueprint plutôt que SQL brut : Laravel génère la syntaxe du driver
        // (CREATE INDEX sur SQLite, ADD INDEX sur MySQL).
        Schema::table($table, function ($blueprint) use ($cols, $name) {
            $blueprint->index($cols, $name);
        });
    }

    private function dropIndexIfExists(string $table, string $index): void
    {
        if (!Schema::hasTable($table)) {
            return;
        }

        $name = $this->indexName($table, $index);

        if (!in_array($name, $this->existingIndexes($table), true)) {
            return;
        }

        Schema::table($table, function ($blueprint) use ($name) {
            $blueprint->dropIndex($name);
        });
    }

    public function up(): void
    {
        foreach ($this->indexes as $table => $indexes) {
            foreach ($indexes as $index => $columns) {
                $this->addIndexIfNotExists($table, $index, $columns);
            }
        }
    }

    public function down(): void
    {
        foreach ($this->indexes as $table => $indexes) {
            foreach ($indexes as $index => $columns) {
                $this->dropIndexIfExists($table, $index);
            }
        }
    }
};