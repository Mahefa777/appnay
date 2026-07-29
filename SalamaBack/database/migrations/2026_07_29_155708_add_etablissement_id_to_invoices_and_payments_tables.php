<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('invoices', 'etablissement_id')) {
            Schema::table('invoices', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
                $table->index('etablissement_id');
            });
        }
        if (!Schema::hasColumn('payments', 'etablissement_id')) {
            Schema::table('payments', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
                $table->index('etablissement_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('invoices', 'etablissement_id')) {
            Schema::table('invoices', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('payments', 'etablissement_id')) {
            Schema::table('payments', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
    }
};
