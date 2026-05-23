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
        // Insérer un enregistrement doctor pour l'utilisateur existant
        $user = DB::table('users')->first();
        
        if ($user && !DB::table('doctors')->where('email', $user->email)->exists()) {
            DB::table('doctors')->insert([
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone ?? '0340000000',
                'specialty' => 'Médecin généraliste',
                'department_id' => 1,
                'license_number' => 'DOC-' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                'availability' => json_encode(['monday' => true, 'tuesday' => true, 'wednesday' => true, 'thursday' => true, 'friday' => true]),
                'consultation_fee' => 25000.00,
                'address' => $user->address ?? 'Antananarivo, Madagascar',
                'gender' => 'M',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Supprimer le doctor créé
        $user = DB::table('users')->first();
        if ($user) {
            DB::table('doctors')->where('email', $user->email)->delete();
        }
    }
};
