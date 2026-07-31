<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Unités de vente / contenance des médicaments
     * (alignement avec la gestion de stock : pièces, boîte, plaquette, sachet, flacon)
     */
    public function up(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            if (!Schema::hasColumn('medicines', 'unite_vente')) {
                $table->string('unite_vente', 20)->default('pieces')->after('seuil_alerte');
            }
            if (!Schema::hasColumn('medicines', 'plaquettes_par_boite')) {
                $table->integer('plaquettes_par_boite')->nullable()->after('unite_vente');
            }
            if (!Schema::hasColumn('medicines', 'comprimes_par_plaquette')) {
                $table->integer('comprimes_par_plaquette')->nullable()->after('plaquettes_par_boite');
            }
        });
    }

    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            if (Schema::hasColumn('medicines', 'comprimes_par_plaquette')) {
                $table->dropColumn('comprimes_par_plaquette');
            }
            if (Schema::hasColumn('medicines', 'plaquettes_par_boite')) {
                $table->dropColumn('plaquettes_par_boite');
            }
            if (Schema::hasColumn('medicines', 'unite_vente')) {
                $table->dropColumn('unite_vente');
            }
        });
    }
};
