<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private function addIndexIfNotExists(string $table, string $index, string $columns): void
    {
        $exists = DB::select("SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ?", [DB::getDatabaseName(), $table, $index]);
        if (empty($exists)) {
            DB::statement("ALTER TABLE `{$table}` ADD INDEX `{$index}` ({$columns})");
        }
    }

    private function dropIndexIfExists(string $table, string $index): void
    {
        $exists = DB::select("SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ?", [DB::getDatabaseName(), $table, $index]);
        if (!empty($exists)) {
            DB::statement("ALTER TABLE `{$table}` DROP INDEX `{$index}`");
        }
    }

    public function up(): void
    {
        $this->addIndexIfNotExists('consultations', 'idx_patient_date', 'patient_id, `date`');
        $this->addIndexIfNotExists('consultations', 'idx_doctor_date', 'doctor_id, `date`');
        $this->addIndexIfNotExists('consultations', 'idx_date', '`date`');
        $this->addIndexIfNotExists('consultations', 'idx_statut', 'statut');
        $this->addIndexIfNotExists('consultations', 'idx_statut_paiement', 'statut_paiement');
        $this->addIndexIfNotExists('consultations', 'idx_etablissement', 'etablissement_id');
        $this->addIndexIfNotExists('consultations', 'idx_created_at', 'created_at');

        $this->addIndexIfNotExists('patients', 'idx_etablissement', 'etablissement_id');
        $this->addIndexIfNotExists('patients', 'idx_phone', 'phone');
        $this->addIndexIfNotExists('patients', 'idx_name', 'nom, prenom');
        $this->addIndexIfNotExists('patients', 'idx_urgence', 'urgence');
        $this->addIndexIfNotExists('patients', 'idx_created_at', 'created_at');
        $this->addIndexIfNotExists('patients', 'idx_sexe', 'sexe');

        $this->addIndexIfNotExists('rdvs', 'idx_date_rdv', 'date_rdv');
        $this->addIndexIfNotExists('rdvs', 'idx_statut', 'statut');
        $this->addIndexIfNotExists('rdvs', 'idx_patient_date', 'id_patient, date_rdv');
        $this->addIndexIfNotExists('rdvs', 'idx_utilisateur_date', 'id_utilisateur, date_rdv');

        $this->addIndexIfNotExists('traitements_patients', 'idx_patient', 'patient_id');
        $this->addIndexIfNotExists('traitements_patients', 'idx_etablissement', 'etablissement_id');

        $this->addIndexIfNotExists('traitements', 'idx_traitement_patient', 'traitement_patient_id');
        $this->addIndexIfNotExists('traitements', 'idx_etablissement', 'etablissement_id');

        $this->addIndexIfNotExists('materiel_composant', 'idx_materiel_id', 'materiel_id');
        $this->addIndexIfNotExists('analyses_registre_examens', 'idx_analyse_registre_id', 'analyse_registre_id');

        $this->addIndexIfNotExists('registre_pf', 'idx_rdv', 'rdv');
        $this->addIndexIfNotExists('registre_pf', 'idx_etablissement', 'etablissement_id');
        $this->addIndexIfNotExists('registre_pf', 'idx_date_registre', 'date_registre');

        $this->addIndexIfNotExists('medicines', 'idx_etablissement', 'etablissement_id');
        $this->addIndexIfNotExists('medicines', 'idx_category', 'category');
        $this->addIndexIfNotExists('medicines', 'idx_stock_alert', 'quantite, seuil_alerte');

        $this->addIndexIfNotExists('personnel', 'idx_etablissement', 'etablissement_id');
        $this->addIndexIfNotExists('users', 'idx_etablissement', 'etablissement_id');

        $this->addIndexIfNotExists('appointments', 'idx_appointment_date', 'appointment_date');
        $this->addIndexIfNotExists('appointments', 'idx_doctor_date', 'doctor_id, appointment_date');
        $this->addIndexIfNotExists('appointments', 'idx_patient_date', 'patient_id, appointment_date');

        $this->addIndexIfNotExists('vital_signs', 'idx_patient_measured', 'patient_id, measured_at');
        $this->addIndexIfNotExists('invoices', 'idx_patient_date', 'patient_id, invoice_date');
        $this->addIndexIfNotExists('payments', 'idx_patient_date', 'patient_id, payment_date');
    }

    public function down(): void
    {
        $this->dropIndexIfExists('consultations', 'idx_patient_date');
        $this->dropIndexIfExists('consultations', 'idx_doctor_date');
        $this->dropIndexIfExists('consultations', 'idx_date');
        $this->dropIndexIfExists('consultations', 'idx_statut');
        $this->dropIndexIfExists('consultations', 'idx_statut_paiement');
        $this->dropIndexIfExists('consultations', 'idx_etablissement');
        $this->dropIndexIfExists('consultations', 'idx_created_at');
        $this->dropIndexIfExists('patients', 'idx_etablissement');
        $this->dropIndexIfExists('patients', 'idx_phone');
        $this->dropIndexIfExists('patients', 'idx_name');
        $this->dropIndexIfExists('patients', 'idx_urgence');
        $this->dropIndexIfExists('patients', 'idx_created_at');
        $this->dropIndexIfExists('patients', 'idx_sexe');
        $this->dropIndexIfExists('rdvs', 'idx_date_rdv');
        $this->dropIndexIfExists('rdvs', 'idx_statut');
        $this->dropIndexIfExists('rdvs', 'idx_patient_date');
        $this->dropIndexIfExists('rdvs', 'idx_utilisateur_date');
        $this->dropIndexIfExists('traitements_patients', 'idx_patient');
        $this->dropIndexIfExists('traitements_patients', 'idx_etablissement');
        $this->dropIndexIfExists('traitements', 'idx_traitement_patient');
        $this->dropIndexIfExists('traitements', 'idx_etablissement');
        $this->dropIndexIfExists('materiel_composant', 'idx_materiel_id');
        $this->dropIndexIfExists('analyses_registre_examens', 'idx_analyse_registre_id');
        $this->dropIndexIfExists('registre_pf', 'idx_rdv');
        $this->dropIndexIfExists('registre_pf', 'idx_etablissement');
        $this->dropIndexIfExists('registre_pf', 'idx_date_registre');
        $this->dropIndexIfExists('medicines', 'idx_etablissement');
        $this->dropIndexIfExists('medicines', 'idx_category');
        $this->dropIndexIfExists('medicines', 'idx_stock_alert');
        $this->dropIndexIfExists('personnel', 'idx_etablissement');
        $this->dropIndexIfExists('users', 'idx_etablissement');
        $this->dropIndexIfExists('appointments', 'idx_appointment_date');
        $this->dropIndexIfExists('appointments', 'idx_doctor_date');
        $this->dropIndexIfExists('appointments', 'idx_patient_date');
        $this->dropIndexIfExists('vital_signs', 'idx_patient_measured');
        $this->dropIndexIfExists('invoices', 'idx_patient_date');
        $this->dropIndexIfExists('payments', 'idx_patient_date');
    }
};
