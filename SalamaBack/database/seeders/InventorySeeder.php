<?php

namespace Database\Seeders;

use App\Models\Inventory;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $inventoryItems = [
            [
                'item_name' => 'Gants en latex',
                'category' => 'Consommables médicaux',
                'description' => 'Gants stériles taille M',
                'quantity' => 500,
                'min_threshold' => 50,
                'max_threshold' => 2000,
                'unit' => 'pièces',
                'unit_price' => 0.50,
                'supplier' => 'Medical Supplies Ltd',
                'sku' => 'GLT-M-001',
                'last_restocked' => now()->subDays(15),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Masques chirurgicaux',
                'category' => 'Consommables médicaux',
                'description' => 'Masques chirurgicaux type IIR',
                'quantity' => 2000,
                'min_threshold' => 200,
                'max_threshold' => 5000,
                'unit' => 'pièces',
                'unit_price' => 0.15,
                'supplier' => 'Medical Supplies Ltd',
                'sku' => 'MSK-CH-002',
                'last_restocked' => now()->subDays(10),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Seringues 5ml',
                'category' => 'Consommables médicaux',
                'description' => 'Seringues stériles avec aiguille',
                'quantity' => 150,
                'min_threshold' => 100,
                'max_threshold' => 1000,
                'unit' => 'pièces',
                'unit_price' => 0.25,
                'supplier' => 'Pharma Supply Co',
                'sku' => 'SRG-5ML-003',
                'last_restocked' => now()->subDays(20),
                'status' => 'low_stock'
            ],
            [
                'item_name' => 'Paracétamol 500mg',
                'category' => 'Médicaments',
                'description' => 'Boîte de 20 comprimés',
                'quantity' => 45,
                'min_threshold' => 20,
                'max_threshold' => 200,
                'unit' => 'boîtes',
                'unit_price' => 2.50,
                'supplier' => 'Pharma Supply Co',
                'sku' => 'PAR-500-004',
                'last_restocked' => now()->subDays(5),
                'status' => 'low_stock'
            ],
            [
                'item_name' => 'Alcool 70°',
                'category' => 'Produits d\'hygiène',
                'description' => 'Flacon de 1L',
                'quantity' => 25,
                'min_threshold' => 10,
                'max_threshold' => 50,
                'unit' => 'flacons',
                'unit_price' => 3.00,
                'supplier' => 'Hygiene Products Inc',
                'sku' => 'ALC-70-005',
                'last_restocked' => now()->subDays(12),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Coton hydrophile',
                'category' => 'Consommables médicaux',
                'description' => 'Paquet de 500g',
                'quantity' => 8,
                'min_threshold' => 5,
                'max_threshold' => 20,
                'unit' => 'paquets',
                'unit_price' => 4.50,
                'supplier' => 'Medical Supplies Ltd',
                'sku' => 'COT-500G-006',
                'last_restocked' => now()->subDays(18),
                'status' => 'low_stock'
            ],
            [
                'item_name' => 'Bandages élastiques',
                'category' => 'Consommables médicaux',
                'description' => 'Bandages 5cm x 5m',
                'quantity' => 75,
                'min_threshold' => 30,
                'max_threshold' => 200,
                'unit' => 'pièces',
                'unit_price' => 1.20,
                'supplier' => 'Medical Supplies Ltd',
                'sku' => 'BDG-EL-007',
                'last_restocked' => now()->subDays(8),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Gel hydroalcoolique',
                'category' => 'Produits d\'hygiène',
                'description' => 'Flacon de 500ml',
                'quantity' => 12,
                'min_threshold' => 15,
                'max_threshold' => 50,
                'unit' => 'flacons',
                'unit_price' => 5.50,
                'supplier' => 'Hygiene Products Inc',
                'sku' => 'GHA-500-008',
                'last_restocked' => now()->subDays(25),
                'status' => 'out_of_stock'
            ],
            [
                'item_name' => 'Compresses stériles',
                'category' => 'Consommables médicaux',
                'description' => 'Boîte de 100 compresses 10x10cm',
                'quantity' => 35,
                'min_threshold' => 20,
                'max_threshold' => 100,
                'unit' => 'boîtes',
                'unit_price' => 8.00,
                'supplier' => 'Medical Supplies Ltd',
                'sku' => 'CMP-10X10-009',
                'last_restocked' => now()->subDays(7),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Thermomètre digital',
                'category' => 'Équipement médical',
                'description' => 'Thermomètre électronique',
                'quantity' => 8,
                'min_threshold' => 3,
                'max_threshold' => 15,
                'unit' => 'pièces',
                'unit_price' => 12.00,
                'supplier' => 'Medical Equipment Co',
                'sku' => 'THM-DIG-010',
                'last_restocked' => now()->subDays(30),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Tensiomètre automatique',
                'category' => 'Équipement médical',
                'description' => 'Tensiomètre brassard automatique',
                'quantity' => 4,
                'min_threshold' => 2,
                'max_threshold' => 10,
                'unit' => 'pièces',
                'unit_price' => 45.00,
                'supplier' => 'Medical Equipment Co',
                'sku' => 'TNS-AUTO-011',
                'last_restocked' => now()->subDays(45),
                'status' => 'in_stock'
            ],
            [
                'item_name' => 'Stéthoscope',
                'category' => 'Équipement médical',
                'description' => 'Stéthoscope acoustique standard',
                'quantity' => 6,
                'min_threshold' => 2,
                'max_threshold' => 12,
                'unit' => 'pièces',
                'unit_price' => 35.00,
                'supplier' => 'Medical Equipment Co',
                'sku' => 'STH-STD-012',
                'last_restocked' => now()->subDays(60),
                'status' => 'in_stock'
            ]
        ];

        foreach ($inventoryItems as $item) {
            Inventory::create($item);
        }

        $this->command->info('Inventory items seeded successfully!');
    }
}
