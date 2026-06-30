<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_patient_date (patient_id, `date`)');
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_doctor_date (doctor_id, `date`)');
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_date (`date`)');
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_statut (statut)');
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_statut_paiement (statut_paiement)');
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');
        DB::statement('ALTER TABLE consultations ADD INDEX IF NOT EXISTS idx_created_at (created_at)');

        DB::statement('ALTER TABLE patients ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');
        DB::statement('ALTER TABLE patients ADD INDEX IF NOT EXISTS idx_phone (phone)');
        DB::statement('ALTER TABLE patients ADD INDEX IF NOT EXISTS idx_name (nom, prenom)');
        DB::statement('ALTER TABLE patients ADD INDEX IF NOT EXISTS idx_urgence (urgence)');
        DB::statement('ALTER TABLE patients ADD INDEX IF NOT EXISTS idx_created_at (created_at)');
        DB::statement('ALTER TABLE patients ADD INDEX IF NOT EXISTS idx_sexe (sexe)');

        DB::statement('ALTER TABLE rdvs ADD INDEX IF NOT EXISTS idx_date_rdv (date_rdv)');
        DB::statement('ALTER TABLE rdvs ADD INDEX IF NOT EXISTS idx_statut (statut)');
        DB::statement('ALTER TABLE rdvs ADD INDEX IF NOT EXISTS idx_patient_date (id_patient, date_rdv)');
        DB::statement('ALTER TABLE rdvs ADD INDEX IF NOT EXISTS idx_utilisateur_date (id_utilisateur, date_rdv)');

        DB::statement('ALTER TABLE traitements_patients ADD INDEX IF NOT EXISTS idx_patient (patient_id)');
        DB::statement('ALTER TABLE traitements_patients ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');

        DB::statement('ALTER TABLE traitements ADD INDEX IF NOT EXISTS idx_traitement_patient (traitement_patient_id)');
        DB::statement('ALTER TABLE traitements ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');

        DB::statement('ALTER TABLE materiel_composant ADD INDEX IF NOT EXISTS idx_materiel_id (materiel_id)');
        DB::statement('ALTER TABLE analyses_registre_examens ADD INDEX IF NOT EXISTS idx_analyse_registre_id (analyse_registre_id)');

        DB::statement('ALTER TABLE registre_pf ADD INDEX IF NOT EXISTS idx_rdv (rdv)');
        DB::statement('ALTER TABLE registre_pf ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');
        DB::statement('ALTER TABLE registre_pf ADD INDEX IF NOT EXISTS idx_date_registre (date_registre)');

        DB::statement('ALTER TABLE medicines ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');
        DB::statement('ALTER TABLE medicines ADD INDEX IF NOT EXISTS idx_category (category)');
        DB::statement('ALTER TABLE medicines ADD INDEX IF NOT EXISTS idx_stock_alert (quantite, seuil_alerte)');

        DB::statement('ALTER TABLE personnel ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');
        DB::statement('ALTER TABLE users ADD INDEX IF NOT EXISTS idx_etablissement (etablissement_id)');

        DB::statement('ALTER TABLE appointments ADD INDEX IF NOT EXISTS idx_appointment_date (appointment_date)');
        DB::statement('ALTER TABLE appointments ADD INDEX IF NOT EXISTS idx_doctor_date (doctor_id, appointment_date)');
        DB::statement('ALTER TABLE appointments ADD INDEX IF NOT EXISTS idx_patient_date (patient_id, appointment_date)');

        DB::statement('ALTER TABLE vital_signs ADD INDEX IF NOT EXISTS idx_patient_measured (patient_id, measured_at)');
        DB::statement('ALTER TABLE invoices ADD INDEX IF NOT EXISTS idx_patient_date (patient_id, invoice_date)');
        DB::statement('ALTER TABLE payments ADD INDEX IF NOT EXISTS idx_patient_date (patient_id, payment_date)');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_patient_date');
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_doctor_date');
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_date');
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_statut');
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_statut_paiement');
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE consultations DROP INDEX IF EXISTS idx_created_at');
        DB::statement('ALTER TABLE patients DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE patients DROP INDEX IF EXISTS idx_phone');
        DB::statement('ALTER TABLE patients DROP INDEX IF EXISTS idx_name');
        DB::statement('ALTER TABLE patients DROP INDEX IF EXISTS idx_urgence');
        DB::statement('ALTER TABLE patients DROP INDEX IF EXISTS idx_created_at');
        DB::statement('ALTER TABLE patients DROP INDEX IF EXISTS idx_sexe');
        DB::statement('ALTER TABLE rdvs DROP INDEX IF EXISTS idx_date_rdv');
        DB::statement('ALTER TABLE rdvs DROP INDEX IF EXISTS idx_statut');
        DB::statement('ALTER TABLE rdvs DROP INDEX IF EXISTS idx_patient_date');
        DB::statement('ALTER TABLE rdvs DROP INDEX IF EXISTS idx_utilisateur_date');
        DB::statement('ALTER TABLE traitements_patients DROP INDEX IF EXISTS idx_patient');
        DB::statement('ALTER TABLE traitements_patients DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE traitements DROP INDEX IF EXISTS idx_traitement_patient');
        DB::statement('ALTER TABLE traitements DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE materiel_composant DROP INDEX IF EXISTS idx_materiel_id');
        DB::statement('ALTER TABLE analyses_registre_examens DROP INDEX IF EXISTS idx_analyse_registre_id');
        DB::statement('ALTER TABLE registre_pf DROP INDEX IF EXISTS idx_rdv');
        DB::statement('ALTER TABLE registre_pf DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE registre_pf DROP INDEX IF EXISTS idx_date_registre');
        DB::statement('ALTER TABLE medicines DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE medicines DROP INDEX IF EXISTS idx_category');
        DB::statement('ALTER TABLE medicines DROP INDEX IF EXISTS idx_stock_alert');
        DB::statement('ALTER TABLE personnel DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE users DROP INDEX IF EXISTS idx_etablissement');
        DB::statement('ALTER TABLE appointments DROP INDEX IF EXISTS idx_appointment_date');
        DB::statement('ALTER TABLE appointments DROP INDEX IF EXISTS idx_doctor_date');
        DB::statement('ALTER TABLE appointments DROP INDEX IF EXISTS idx_patient_date');
        DB::statement('ALTER TABLE vital_signs DROP INDEX IF EXISTS idx_patient_measured');
        DB::statement('ALTER TABLE invoices DROP INDEX IF EXISTS idx_patient_date');
        DB::statement('ALTER TABLE payments DROP INDEX IF EXISTS idx_patient_date');
    }
};
