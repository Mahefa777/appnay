<?php

namespace Database\Seeders;

use App\Models\Medicine;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MedicineMassSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $names = [
            'Paracétamol', 'Amoxicilline', 'Ibuprofène', 'Aspirine', 'Metformine', 'Atorvastatine', 'Lisinopril', 'Oméprazole',
            'Salbutamol', 'Cétirizine', 'Azithromycine', 'Ciprofloxacine', 'Doxycycline', 'Prednisone', 'Hydrocortisone',
            'Insuline glargine', 'Insuline lispro', 'Lévothyroxine', 'Warfarine', 'Clopidogrel', 'Simvastatine', 'Furosémide',
            'Hydrochlorothiazide', 'Sertraline', 'Fluoxétine', 'Alprazolam', 'Diazépam', 'Lorazépam', 'Gabapentine',
            'Prégabaline', 'Tramadol', 'Morphine', 'Kétorolac', 'Naproxène', 'Colchicine', 'Allopurinol', 'Métronidazole',
            'Lansoprazole', 'Pantoprazole', 'Erythromycine', 'Clarithromycine', 'Vancomycine', 'Gentamicine', 'Amikacine',
            'Ceftriaxone', 'Cefuroxime', 'Céfalexine', 'Méropénem', 'Pipéracilline-tazobactam', 'Enoxaparine', 'Héparine',
            'Fentanyl', 'Codéine', 'Oxycodone', 'Naloxone', 'Lévofloxacine', 'Moxifloxacine', 'Nitrofurantoïne',
            'Triméthoprime-sulfaméthoxazole', 'Clindamycine', 'Méthotrexate', 'Cyclophosphamide', 'Imatinib', 'Rituximab',
            'Ivermectine', 'Albendazole', 'Praziquantel', 'Béclométhasone', 'Fluticasone', 'Montélukast', 'Loratadine',
            'Lévocétirizine', 'Dexaméthasone', 'Méthylprednisolone', 'Budesonide', 'Bisoprolol', 'Métoprolol', 'Propranolol',
            'Carvédilol', 'Amlodipine', 'Nifédipine', 'Diltiazem', 'Vérapamil', 'Clonidine', 'Méthyldopa', 'Nitroglycérine',
            'Isosorbide mononitrate', 'Sildénafil', 'Tadalafil', 'Finastéride', 'Dutastéride', 'Tamsulosine', 'Tamoxifène',
            'Levonorgestrel', 'Éthinylestradiol', 'Progestérone', 'Sucralfate', 'Lactulose', 'Lopéramide', 'Ondansétron',
            'Métoclopramide', 'Insuline humaine', 'Salmétérol', 'Formotérol', 'Tiotropium', 'Ipratropium', 'Azathioprine',
            'Mycophénolate', 'Sulfate de fer', 'Vitamine D', 'Vitamine B12', 'Calcium gluconate'
        ];

        $categories = [
            'Antalgique', 'Antibiotique', 'Anti-inflammatoire', 'Antihypertenseur', 'Cardiovasculaire', 'Gastro-intestinal',
            'Respiratoire', 'Endocrinien', 'Psychiatrique', 'Antiparasitaire', 'Anti-asthmatique', 'Hématologie', 'Anticancéreux',
            'Vitamines & Suppléments', 'Urologie', 'Gynécologie'
        ];

        $dosageForms = ['Comprimé', 'Gélule', 'Sirop', 'Injection', 'Aérosol', 'Pommade', 'Suppositoire', 'Patch'];
        $manufacturers = ['PharmaMad', 'BioLab', 'MediPlus', 'HealthVit', 'RespCare', 'GlobalPharma', 'NovaMed', 'SanteCorp'];

        $entries = [];
        foreach ($names as $idx => $name) {
            $generic = $name;
            $category = $categories[$idx % count($categories)];
            $dosage = $dosageForms[$idx % count($dosageForms)];
            $strengths = ['100mg','250mg','300mg','400mg','500mg','10mg/ml','20mg/ml','5mg'];
            $strength = $strengths[$idx % count($strengths)];
            $price = rand(200, 20000);
            $stock = rand(0, 2000);
            $min = rand(10, 100);
            $manufacturer = $manufacturers[$idx % count($manufacturers)];
            $batch = 'BATCH' . str_pad((string)($idx + 1), 4, '0', STR_PAD_LEFT);
            $expiry = now()->addMonths(rand(12, 60))->format('Y-m-d');

            $entries[] = [
                'name' => $name . ' ' . $strength,
                'generic_name' => $generic,
                'category' => $category,
                'description' => "Description pour $name",
                'dosage_form' => $dosage,
                'strength' => $strength,
                'price' => $price,
                'stock_quantity' => $stock,
                'min_stock_level' => $min,
                'manufacturer' => $manufacturer,
                'batch_number' => $batch,
                'expiry_date' => $expiry,
                'requires_prescription' => rand(0,1) === 1,
                'is_active' => true,
            ];
        }

        foreach (array_chunk($entries, 50) as $chunk) {
            Medicine::insert($chunk);
        }

        $this->command->info('MedicineMassSeeder: inserted ' . count($entries) . ' medicines');
    }
}
