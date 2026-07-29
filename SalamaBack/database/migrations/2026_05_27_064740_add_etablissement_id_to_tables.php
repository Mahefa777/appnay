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
        // Users table - add etablissement_id and personnel_id (nullable)
        if (!Schema::hasColumn('users', 'etablissement_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->nullable()->after('id');
            });
        }
        if (!Schema::hasColumn('users', 'personnel_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->unsignedBigInteger('personnel_id')->nullable()->after('etablissement_id');
            });
        }

        // Patients table - add etablissement_id with default 1
        if (!Schema::hasColumn('patients', 'etablissement_id')) {
            Schema::table('patients', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }

        // Consultations table - add etablissement_id with default 1
        if (!Schema::hasColumn('consultations', 'etablissement_id')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }

        // Registre PF table - add etablissement_id with default 1
        if (!Schema::hasColumn('registre_pf', 'etablissement_id')) {
            Schema::table('registre_pf', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }

        // Registre CPN Echo table - add etablissement_id with default 1
        if (Schema::hasTable('registre_cpn_echo') && !Schema::hasColumn('registre_cpn_echo', 'etablissement_id')) {
            Schema::table('registre_cpn_echo', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }

        // Traitements Patients table - add etablissement_id with default 1
        if (!Schema::hasColumn('traitements_patients', 'etablissement_id')) {
            Schema::table('traitements_patients', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }

        // Traitements table - add etablissement_id with default 1
        if (!Schema::hasColumn('traitements', 'etablissement_id')) {
            Schema::table('traitements', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }

        // Medicines table - add etablissement_id with default 1
        if (!Schema::hasColumn('medicines', 'etablissement_id')) {
            Schema::table('medicines', function (Blueprint $table) {
                $table->unsignedBigInteger('etablissement_id')->default(1)->after('id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove columns in reverse order
        if (Schema::hasColumn('medicines', 'etablissement_id')) {
            Schema::table('medicines', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('traitements', 'etablissement_id')) {
            Schema::table('traitements', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('traitements_patients', 'etablissement_id')) {
            Schema::table('traitements_patients', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasTable('registre_cpn_echo') && Schema::hasColumn('registre_cpn_echo', 'etablissement_id')) {
            Schema::table('registre_cpn_echo', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('registre_pf', 'etablissement_id')) {
            Schema::table('registre_pf', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('consultations', 'etablissement_id')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('patients', 'etablissement_id')) {
            Schema::table('patients', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
        if (Schema::hasColumn('users', 'personnel_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('personnel_id');
            });
        }
        if (Schema::hasColumn('users', 'etablissement_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('etablissement_id');
            });
        }
    }
};
