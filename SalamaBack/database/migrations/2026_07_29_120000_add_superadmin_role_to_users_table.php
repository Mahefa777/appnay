<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * `ALTER TABLE ... MODIFY COLUMN ... ENUM` est du SQL MySQL : SQLite
     * (base des tests) le refuse. Cette migration ne s'applique qu'à MySQL.
     */
    private function isMysql(): bool
    {
        return in_array(DB::getDriverName(), ['mysql', 'mariadb'], true);
    }

    public function up(): void
    {
        if (!$this->isMysql()) {
            return;
        }

        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin','doctor','nurse','pharmacist','secretary','manager','superadmin') NOT NULL DEFAULT 'nurse'");
    }

    public function down(): void
    {
        if (!$this->isMysql()) {
            return;
        }

        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin','doctor','nurse','pharmacist','secretary','manager') NOT NULL DEFAULT 'nurse'");
    }
};
