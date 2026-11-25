<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasTable('rdvs')) {
            // Passer statut en VARCHAR(50) sur MySQL/MariaDB uniquement.
            if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
                DB::statement("ALTER TABLE `rdvs` MODIFY COLUMN `statut` VARCHAR(50) NOT NULL DEFAULT 'planifié'");
            }

            Schema::table('rdvs', function (Blueprint $table) {
                if (!Schema::hasColumn('rdvs', 'etablissement_id')) {
                    $table->unsignedBigInteger('etablissement_id')->nullable()->after('id')->index();
                }

                if (!Schema::hasColumn('rdvs', 'salle')) {
                    $table->string('salle', 100)->nullable()->after('motif');
                }

                if (!Schema::hasColumn('rdvs', 'duree_minutes')) {
                    $table->unsignedSmallInteger('duree_minutes')->default(30)->after('heure_rdv');
                }

                if (!Schema::hasColumn('rdvs', 'prix')) {
                    $table->decimal('prix', 10, 2)->default(0.00)->after('salle');
                }

                if (!Schema::hasColumn('rdvs', 'statut_paiement')) {
                    $table->string('statut_paiement', 50)->default('impayé')->after('prix');
                }

                if (!Schema::hasColumn('rdvs', 'priorite')) {
                    $table->string('priorite', 30)->default('normale')->after('statut_paiement');
                }

                if (!Schema::hasColumn('rdvs', 'historique')) {
                    $table->json('historique')->nullable()->after('notes');
                }

                if (!Schema::hasColumn('rdvs', 'waiting_queue_id')) {
                    $table->unsignedBigInteger('waiting_queue_id')->nullable()->after('historique')->index();
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('rdvs')) {
            Schema::table('rdvs', function (Blueprint $table) {
                $cols = ['salle', 'duree_minutes', 'prix', 'statut_paiement', 'priorite', 'historique', 'waiting_queue_id'];
                foreach ($cols as $col) {
                    if (Schema::hasColumn('rdvs', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
