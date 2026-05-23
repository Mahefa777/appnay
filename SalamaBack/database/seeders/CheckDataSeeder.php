<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CheckDataSeeder extends Seeder
{
    public function run(): void
    {
        // Check medicines table
        $medicines = DB::table('medicines')->select('id', 'name', 'generic_name', 'category')->get();
        $this->command->info('Medicines table count: ' . $medicines->count());
        foreach ($medicines as $medicine) {
            $this->command->line("- ID: {$medicine->id}, Name: {$medicine->name}, Generic: {$medicine->generic_name}, Category: {$medicine->category}");
        }
        
        $this->command->line('');
        
        // Check staff table
        $staff = DB::table('staff')->select('id', 'first_name', 'last_name', 'email', 'role')->get();
        $this->command->info('Staff table count: ' . $staff->count());
        foreach ($staff as $person) {
            $this->command->line("- ID: {$person->id}, Name: {$person->first_name} {$person->last_name}, Email: {$person->email}, Role: {$person->role}");
        }
    }
}
