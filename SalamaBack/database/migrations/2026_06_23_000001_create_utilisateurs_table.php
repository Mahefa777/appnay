<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('utilisateurs', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 255);
            $table->string('prenom', 255);
            $table->string('email', 255)->unique();
            $table->string('mot_de_passe_hash', 255);
            $table->enum('role', ['admin', 'medecin', 'infirmier', 'secretaire', 'laborantin'])->default('secretaire');
            $table->boolean('actif')->default(true);
            $table->string('remember_token', 100)->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('email');
            $table->index('role');
            $table->index('actif');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utilisateurs');
    }
};
