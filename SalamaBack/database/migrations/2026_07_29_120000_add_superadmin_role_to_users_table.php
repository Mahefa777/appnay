<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin','doctor','nurse','pharmacist','secretary','manager','superadmin') NOT NULL DEFAULT 'nurse'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin','doctor','nurse','pharmacist','secretary','manager') NOT NULL DEFAULT 'nurse'");
    }
};
