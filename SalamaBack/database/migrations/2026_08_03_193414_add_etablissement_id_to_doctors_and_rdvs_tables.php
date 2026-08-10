<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ✅ Seulement rdvs — doctors a déjà la colonne
        if (!Schema::hasColumn('rdvs', 'etablissement_id')) {
            Schema::table('rdvs', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->nullable()->after('id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('rdvs', 'etablissement_id')) {
            Schema::table('rdvs', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
    }
};
