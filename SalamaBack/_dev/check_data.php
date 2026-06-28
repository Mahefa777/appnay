<?php

// Check if tables have data
try {
    // Check medicines table
    $medicines = DB::table('medicines')->select('id', 'name', 'generic_name', 'category')->get();
    echo "Medicines table count: " . $medicines->count() . "\n";
    foreach ($medicines as $medicine) {
        echo "- ID: {$medicine->id}, Name: {$medicine->name}, Generic: {$medicine->generic_name}, Category: {$medicine->category}\n";
    }
    
    echo "\n";
    
    // Check staff table
    $staff = DB::table('staff')->select('id', 'first_name', 'last_name', 'email', 'role')->get();
    echo "Staff table count: " . $staff->count() . "\n";
    foreach ($staff as $person) {
        echo "- ID: {$person->id}, Name: {$person->first_name} {$person->last_name}, Email: {$person->email}, Role: {$person->role}\n";
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
