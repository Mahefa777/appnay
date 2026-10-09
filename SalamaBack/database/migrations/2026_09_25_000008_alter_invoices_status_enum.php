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

        DB::statement("ALTER TABLE invoices MODIFY COLUMN status 
            ENUM('draft','issued','sent','partially_paid','paid','overdue','cancelled') 
            NOT NULL DEFAULT 'draft'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }

        DB::statement("ALTER TABLE invoices MODIFY COLUMN status 
            ENUM('draft','sent','paid','overdue','cancelled') 
            NOT NULL DEFAULT 'draft'");
    }
};
