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
        if (!Schema::hasTable('registre_cpn_echo')) {
            Schema::create('registre_cpn_echo', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('etablissement_id')->default(1);
                $table->date('date_registre')->nullable();
                $table->string('nom', 100)->nullable();
                $table->string('prenom', 100)->nullable();
                $table->integer('age')->nullable();
                $table->string('telephone', 30)->nullable();
                $table->string('adresse')->nullable();
                $table->string('profession', 100)->nullable();
                $table->string('type', 50)->nullable()->default('cpn');
                $table->date('rdv_cpn')->nullable();
                $table->date('ddr')->nullable();
                $table->date('dpa')->nullable();
                $table->date('rdv_echo')->nullable();
                $table->date('dpa_echo')->nullable();
                $table->string('gestite', 20)->nullable();
                $table->string('parite', 20)->nullable();
                $table->string('avortement', 20)->nullable();
                $table->string('sa', 20)->nullable();
                $table->text('observations')->nullable();
                $table->string('presentation', 100)->nullable();
                $table->text('biometrie')->nullable();
                $table->string('placenta', 100)->nullable();
                $table->string('liquide_amniotique', 100)->nullable();
                $table->text('compte_rendu')->nullable();
                $table->timestamps();
                $table->softDeletes();
                $table->index('etablissement_id');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('registre_cpn_echo');
    }
};
