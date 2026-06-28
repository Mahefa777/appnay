<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parametres_centre', function (Blueprint $table) {
            $table->id();
            $table->string('nom_centre', 255);
            $table->string('adresse', 500);
            $table->string('telephone', 20);
            $table->string('email', 255)->nullable();
            $table->string('logo_url', 500)->nullable();
            $table->string('devise', 10)->default('Ar');
            $table->string('medecin_directeur', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parametres_centre');
    }
};
