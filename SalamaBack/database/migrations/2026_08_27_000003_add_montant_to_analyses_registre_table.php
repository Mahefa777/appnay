<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('analyses_registre', function (Blueprint $table) {
            if (!Schema::hasColumn('analyses_registre', 'montant')) {
                $table->decimal('montant', 10, 2)->nullable()->default(0)->after('statut_paiement');
            }
        });
    }

    public function down(): void
    {
        Schema::table('analyses_registre', function (Blueprint $table) {
            if (Schema::hasColumn('analyses_registre', 'montant')) {
                $table->dropColumn('montant');
            }
        });
    }
};