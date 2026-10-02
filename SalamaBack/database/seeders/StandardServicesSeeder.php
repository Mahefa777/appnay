<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Service;
use App\Models\Etablissement;
use App\Services\StandardServiceCatalog;

class StandardServicesSeeder extends Seeder
{
    public function run(): void
    {
        $etablissements = Etablissement::all();
        if ($etablissements->isEmpty()) {
            $etablissements = collect([(object)['id' => 1]]);
        }

        $standardServices = [
            // Consultations
            [
                'code' => 'CONS-GEN',
                'name' => 'Consultation Médecine Générale',
                'category' => 'Consultations',
                'price' => 20000.00,
                'duration_minutes' => 20,
                'description' => 'Consultation clinique de médecine générale',
            ],
            [
                'code' => 'CONS-SPE',
                'name' => 'Consultation Spécialisée',
                'category' => 'Consultations',
                'price' => 30000.00,
                'duration_minutes' => 30,
                'description' => 'Consultation médicale spécialisée',
            ],
            [
                'code' => 'CONS-URG',
                'name' => 'Consultation Urgence',
                'category' => 'Consultations',
                'price' => 25000.00,
                'duration_minutes' => 15,
                'description' => 'Prise en charge médicale d\'urgence',
            ],

            // Laboratoire & Analyses
            [
                'code' => 'NFS',
                'name' => 'Numération Formule Sanguine (NFS)',
                'category' => 'Laboratoire',
                'price' => 15000.00,
                'duration_minutes' => 15,
                'description' => 'Hémogramme complet',
            ],
            [
                'code' => 'GLYC',
                'name' => 'Glycémie à jeun',
                'category' => 'Laboratoire',
                'price' => 5000.00,
                'duration_minutes' => 10,
                'description' => 'Mesure de la glycémie sanguine',
            ],
            [
                'code' => 'GE-TEST',
                'name' => 'Goutte Épaisse / TDR Paludisme',
                'category' => 'Laboratoire',
                'price' => 8000.00,
                'duration_minutes' => 15,
                'description' => 'Dépistage du paludisme',
            ],
            [
                'code' => 'ECBU',
                'name' => 'Examen Cytobactériologique des Urines (ECBU)',
                'category' => 'Laboratoire',
                'price' => 18000.00,
                'duration_minutes' => 20,
                'description' => 'Analyse microbiologique urinaire',
            ],
            [
                'code' => 'TP-INR',
                'name' => 'Taux de Prothrombine / INR',
                'category' => 'Laboratoire',
                'price' => 12000.00,
                'duration_minutes' => 15,
                'description' => 'Bilan de coagulation',
            ],

            // Soins & Traitements
            [
                'code' => 'INJ-IM',
                'name' => 'Injection Intramusculaire (IM)',
                'category' => 'Soins & Traitements',
                'price' => 3000.00,
                'duration_minutes' => 10,
                'description' => 'Administration de traitement par voie IM',
            ],
            [
                'code' => 'INJ-IV',
                'name' => 'Injection Intraveineuse (IV) / Perfusion',
                'category' => 'Soins & Traitements',
                'price' => 6000.00,
                'duration_minutes' => 30,
                'description' => 'Pose de voie veineuse et perfusion',
            ],
            [
                'code' => 'PANS-SIMP',
                'name' => 'Pansement Simple',
                'category' => 'Soins & Traitements',
                'price' => 5000.00,
                'duration_minutes' => 15,
                'description' => 'Nettoyage et réfection de pansement',
            ],
            [
                'code' => 'SUT-PET',
                'name' => 'Suture Petite Plaie',
                'category' => 'Soins & Traitements',
                'price' => 15000.00,
                'duration_minutes' => 25,
                'description' => 'Suture et désinfection de plaie',
            ],

            // Échographie & Maternité (CPN / Écho / PF)
            [
                'code' => 'ECHO-OBST',
                'name' => 'Échographie Obstétricale',
                'category' => 'Échographie & Maternité',
                'price' => 25000.00,
                'duration_minutes' => 20,
                'description' => 'Échographie de suivi de grossesse',
            ],
            [
                'code' => 'ECHO-ABD',
                'name' => 'Échographie Abdomino-Pelvienne',
                'category' => 'Échographie & Maternité',
                'price' => 30000.00,
                'duration_minutes' => 20,
                'description' => 'Échographie abdominale et pelvienne complète',
            ],
            [
                'code' => 'CONS-CPN',
                'name' => 'Consultation Prénatale (CPN)',
                'category' => 'Échographie & Maternité',
                'price' => 10000.00,
                'duration_minutes' => 20,
                'description' => 'Suivi de maternité et grossesse',
            ],
            [
                'code' => 'CONS-PF',
                'name' => 'Consultation Planning Familial',
                'category' => 'Échographie & Maternité',
                'price' => 5000.00,
                'duration_minutes' => 15,
                'description' => 'Consultation et méthode de planification familiale',
            ],
        ];

        // Le catalogue de référence fait foi : on y ajoute les tarifs qui
        // manqueraient dans la liste ci-dessus (journées de soins, etc.).
        $standardServices = array_merge($standardServices, array_filter(
            StandardServiceCatalog::liste(),
            fn (array $item) => !in_array($item['code'], array_column($standardServices, 'code'), true)
        ));

        foreach ($etablissements as $etab) {
            foreach ($standardServices as $item) {
                Service::firstOrCreate(
                    [
                        'etablissement_id' => $etab->id,
                        'code' => $item['code'],
                    ],
                    array_merge($item, [
                        'etablissement_id' => $etab->id,
                        'is_active' => true,
                    ])
                );
            }
        }
    }
}
