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
        Schema::create('superadmin_settings', function (Blueprint $table) {
            $table->id();

            // Identite & Branding de la Plateforme (SaaS)
            $table->string('app_name')->default('Salama');
            $table->string('app_slogan')->nullable()->default('Plateforme de Gestion Medicale');
            $table->string('app_logo_url', 500)->nullable();
            $table->string('email_support')->nullable()->default('support@salama.mg');
            $table->string('telephone_support', 50)->nullable()->default('+261 34 00 000 00');
            $table->string('adresse_siege')->nullable()->default('Antananarivo, Madagascar');
            $table->string('site_web', 255)->nullable();
            $table->string('devise_defaut', 10)->default('Ar');

            // Systeme & Gestion globale des etablissements
            $table->boolean('mode_maintenance')->default(false);
            $table->text('message_maintenance')->nullable();
            $table->boolean('allow_etablissement_registration')->default(true);
            $table->integer('duree_essai_jours')->default(14);
            $table->integer('max_upload_size_mb')->default(10);
            $table->integer('session_timeout_minutes')->default(120);

            // Securite & Politiques
            $table->boolean('force_strong_passwords')->default(false);
            $table->integer('max_login_attempts')->default(5);

            // Notifications & Alertes SuperAdmin
            $table->string('notification_email_admin')->nullable()->default('admin@salama.mg');
            $table->integer('alerte_expiration_jours')->default(7);
            $table->boolean('notifier_nouvelle_inscription')->default(true);
            $table->boolean('notifier_demande_upgrade')->default(true);

            // Legal & Liens publics
            $table->string('cgu_url', 500)->nullable();
            $table->string('confidentialite_url', 500)->nullable();
            $table->text('mentions_legales')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('superadmin_settings');
    }
};