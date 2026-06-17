<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        if (Schema::hasTable('analyses_registre')) {
            Schema::table('analyses_registre', function (Blueprint $table) {
                if (!Schema::hasColumn('analyses_registre', 'deleted_at')) {
                    $table->softDeletes();
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (Schema::hasTable('analyses_registre')) {
            Schema::table('analyses_registre', function (Blueprint $table) {
                if (Schema::hasColumn('analyses_registre', 'deleted_at')) {
                    $table->dropSoftDeletes();
                }
            });
        }
    }
};
