<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $tables = [
            'users',
            'personnel',
            'etablissements',
            'subscriptions',
            'subscription_plans',
            'subscription_upgrade_requests',
            'subscription_usages',
            'superadmin_settings',
            'admissions',
            'appointments',
            'consultations',
            'departments',
            'diagnoses',
            'doctors',
            'etablissement_invitation_codes',
            'insurances',
            'inventory',
            'invoices',
            'laboratory_tests',
            'materiel',
            'materiel_composants',
            'medical_documents',
            'module_accesses',
            'parametres_centre',
            'patient_insurances',
            'payments',
            'prescriptions',
            'purchase_orders',
            'purchase_order_items',
            'services',
            'staff',
            'stock_movements',
            'suppliers',
            'vaccinations',
            'vital_signs',
            'waiting_queues',
        ];

        foreach ($tables as $table) {
            if (Schema::hasTable($table) && !Schema::hasColumn($table, 'deleted_at')) {
                try {
                    Schema::table($table, function (Blueprint $tableGroup) {
                        $tableGroup->softDeletes();
                    });
                } catch (\Exception $e) {
                    // Ignore if column already exists or fails
                }
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
    }
};
