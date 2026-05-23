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
        Schema::table('medicines', function (Blueprint $table) {
            if (!Schema::hasColumn('medicines', 'nom')) {
                $table->string('nom', 150)->after('id');
            }
            if (!Schema::hasColumn('medicines', 'prix')) {
                $table->decimal('prix', 10, 2)->default(0)->after('nom');
            }
            if (!Schema::hasColumn('medicines', 'quantite')) {
                $table->integer('quantite')->default(0)->after('prix');
            }
            if (!Schema::hasColumn('medicines', 'seuil_alerte')) {
                $table->integer('seuil_alerte')->default(10)->after('quantite');
            }
            if (!Schema::hasColumn('medicines', 'date_expiration')) {
                $table->date('date_expiration')->nullable()->after('seuil_alerte');
            }
            if (!Schema::hasColumn('medicines', 'description')) {
                $table->text('description')->nullable()->after('date_expiration');
            }
            if (!Schema::hasColumn('medicines', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            if (Schema::hasColumn('medicines', 'nom')) {
                $table->dropColumn('nom');
            }
            if (Schema::hasColumn('medicines', 'prix')) {
                $table->dropColumn('prix');
            }
            if (Schema::hasColumn('medicines', 'quantite')) {
                $table->dropColumn('quantite');
            }
            if (Schema::hasColumn('medicines', 'seuil_alerte')) {
                $table->dropColumn('seuil_alerte');
            }
            if (Schema::hasColumn('medicines', 'date_expiration')) {
                $table->dropColumn('date_expiration');
            }
            if (Schema::hasColumn('medicines', 'deleted_at')) {
                $table->dropSoftDeletes();
            }
        });
    }
};
