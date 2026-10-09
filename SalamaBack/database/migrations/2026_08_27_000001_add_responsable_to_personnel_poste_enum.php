<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }

        DB::statement("ALTER TABLE personnel MODIFY COLUMN poste ENUM('admin','gerant','medecin','docteur','infirmiere','pharmacien','responsable') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }

        DB::statement("ALTER TABLE personnel MODIFY COLUMN poste ENUM('admin','gerant','medecin','docteur','infirmiere','pharmacien') NOT NULL");
    }
};
