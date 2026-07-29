<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SubscriptionPlan;
use App\Models\ModuleAccess;

class SubscriptionPlanSeeder extends Seeder
{
    public function run(): void
    {
        // Clear existing
        ModuleAccess::query()->delete();
        SubscriptionPlan::query()->delete();

        // ===== PLAN STANDARD =====
        $standard = SubscriptionPlan::create([
            'name' => 'standard',
            'display_name' => 'Standard',
            'description' => 'Plan essentiel pour les centres médicaux - Modules de base inclus',
            'price_monthly' => 29000, // 29 000 Ar/mois
            'price_yearly' => 290000, // 290 000 Ar/an (2 mois offerts)
            'trial_days' => 30,
            'is_active' => true,
            'is_popular' => false,
            'sort_order' => 1,
            'features' => [
                'Gestion patients illimitée',
                'Consultations et prescriptions',
                'Rendez-vous et agenda',
                'Facturation et paiements',
                'Assurances',
                'Statistiques de base',
                'Paramètres du centre',
                'Registres PF/CPN',
                'Laboratoire',
                'Traitements',
                'Matériel/Équipements',
            ],
            'limits' => [
                'max_patients' => null, // illimité
                'max_staff' => 10,
                'max_locations' => 1,
                'max_storage_mb' => 5000, // 5 GB
                'max_api_calls_per_month' => 10000,
            ],
            'modules' => [
                'patients', 'consultations', 'appointments', 'staff',
                'statistics', 'billing', 'settings',
                'registre_pf', 'registre_cpn', 'laboratory', 'treatments', 'equipment',
            ],
        ]);

        // Standard plan modules - ALL modules EXCEPT 4 premium ones
        $standardModules = [
            // CORE modules (always enabled)
            ['module_key' => 'patients', 'module_name' => 'Patients', 'description' => 'Gestion des patients et dossiers médicaux', 'is_core' => true, 'sort_order' => 1],
            ['module_key' => 'consultations', 'module_name' => 'Consultations', 'description' => 'Consultations médicales et prescriptions', 'is_core' => true, 'sort_order' => 2],
            ['module_key' => 'appointments', 'module_name' => 'Rendez-vous', 'description' => 'Planification et gestion des RDV', 'is_core' => true, 'sort_order' => 3],
            ['module_key' => 'staff', 'module_name' => 'Personnel', 'description' => 'Gestion du personnel médical et administratif', 'is_core' => true, 'sort_order' => 4],
            ['module_key' => 'statistics', 'module_name' => 'Statistiques', 'description' => 'Tableaux de bord et rapports', 'is_core' => true, 'sort_order' => 5],
            ['module_key' => 'billing', 'module_name' => 'Facturation', 'description' => 'Factures, paiements et assurances', 'is_core' => true, 'sort_order' => 6],
            ['module_key' => 'settings', 'module_name' => 'Paramètres', 'description' => 'Configuration du centre', 'is_core' => true, 'sort_order' => 7],

            // MEDICAL modules (included in Standard)
            ['module_key' => 'registre_pf', 'module_name' => 'Registre PF', 'description' => 'Registre planification familiale', 'is_core' => false, 'sort_order' => 10],
            ['module_key' => 'registre_cpn', 'module_name' => 'Registre CPN', 'description' => 'Registre consultation prénatale', 'is_core' => false, 'sort_order' => 11],
            ['module_key' => 'laboratory', 'module_name' => 'Laboratoire', 'description' => 'Examens laboratoire et résultats', 'is_core' => false, 'sort_order' => 12],
            ['module_key' => 'treatments', 'module_name' => 'Traitements', 'description' => 'Plans de traitement et signes vitaux', 'is_core' => false, 'sort_order' => 13],
            ['module_key' => 'equipment', 'module_name' => 'Matériel', 'description' => 'Gestion équipements médicaux', 'is_core' => false, 'sort_order' => 14],
            ['module_key' => 'financial_dashboard', 'module_name' => 'Dashboard financier', 'description' => 'Analyses financières avancées', 'is_core' => false, 'sort_order' => 15],

            // PREMIUM modules - DISABLED in Standard
            ['module_key' => 'waiting_queue', 'module_name' => 'File d\'attente', 'description' => 'Gestion de la file d\'attente patients', 'is_core' => false, 'is_enabled' => false, 'sort_order' => 20],
            ['module_key' => 'pharmacy', 'module_name' => 'Pharmacie', 'description' => 'Gestion pharmacie, stocks et délivrance', 'is_core' => false, 'is_enabled' => false, 'sort_order' => 21],
            ['module_key' => 'medical_documents', 'module_name' => 'Documents médicaux', 'description' => 'Gestion documents, images, résultats', 'is_core' => false, 'is_enabled' => false, 'sort_order' => 22],
            ['module_key' => 'multi_location', 'module_name' => 'Multi-sites', 'description' => 'Gestion de plusieurs sites/établissements', 'is_core' => false, 'is_enabled' => false, 'sort_order' => 23],
        ];

        foreach ($standardModules as $index => $module) {
            ModuleAccess::create([
                'subscription_plan_id' => $standard->id,
                'module_key' => $module['module_key'],
                'module_name' => $module['module_name'],
                'description' => $module['description'],
                'is_enabled' => $module['is_enabled'] ?? true,
                'is_core' => $module['is_core'] ?? false,
                'sort_order' => $module['sort_order'],
            ]);
        }

        // ===== PLAN PREMIUM =====
        $premium = SubscriptionPlan::create([
            'name' => 'premium',
            'display_name' => 'Premium',
            'description' => 'Plan complet avec tous les modules - Pour centres médicaux avancés',
            'price_monthly' => 79000, // 79 000 Ar/mois
            'price_yearly' => 790000, // 790 000 Ar/an (2 mois offerts)
            'trial_days' => 30,
            'is_active' => true,
            'is_popular' => true,
            'sort_order' => 2,
            'features' => [
                'Tout le plan Standard',
                'File d\'attente patients',
                'Pharmacie complète',
                'Documents médicaux',
                'Multi-sites (jusqu\'à 3)',
                'API Access',
                'Support prioritaire',
            ],
            'limits' => [
                'max_patients' => null,
                'max_staff' => 50,
                'max_locations' => 3,
                'max_storage_mb' => 50000, // 50 GB
                'max_api_calls_per_month' => 100000,
            ],
            'modules' => [
                'patients', 'consultations', 'appointments', 'staff',
                'statistics', 'billing', 'settings',
                'registre_pf', 'registre_cpn', 'laboratory', 'treatments', 'equipment',
                'financial_dashboard',
                'waiting_queue', 'pharmacy', 'medical_documents', 'multi_location',
            ],
        ]);

        // Premium plan modules - ALL enabled
        $premiumModules = [
            // CORE
            ['module_key' => 'patients', 'module_name' => 'Patients', 'description' => 'Gestion des patients et dossiers médicaux', 'is_core' => true, 'sort_order' => 1],
            ['module_key' => 'consultations', 'module_name' => 'Consultations', 'description' => 'Consultations médicales et prescriptions', 'is_core' => true, 'sort_order' => 2],
            ['module_key' => 'appointments', 'module_name' => 'Rendez-vous', 'description' => 'Planification et gestion des RDV', 'is_core' => true, 'sort_order' => 3],
            ['module_key' => 'staff', 'module_name' => 'Personnel', 'description' => 'Gestion du personnel médical et administratif', 'is_core' => true, 'sort_order' => 4],
            ['module_key' => 'statistics', 'module_name' => 'Statistiques', 'description' => 'Tableaux de bord et rapports', 'is_core' => true, 'sort_order' => 5],
            ['module_key' => 'billing', 'module_name' => 'Facturation', 'description' => 'Factures, paiements et assurances', 'is_core' => true, 'sort_order' => 6],
            ['module_key' => 'settings', 'module_name' => 'Paramètres', 'description' => 'Configuration du centre', 'is_core' => true, 'sort_order' => 7],

            // MEDICAL
            ['module_key' => 'registre_pf', 'module_name' => 'Registre PF', 'description' => 'Registre planification familiale', 'is_core' => false, 'sort_order' => 10],
            ['module_key' => 'registre_cpn', 'module_name' => 'Registre CPN', 'description' => 'Registre consultation prénatale', 'is_core' => false, 'sort_order' => 11],
            ['module_key' => 'laboratory', 'module_name' => 'Laboratoire', 'description' => 'Examens laboratoire et résultats', 'is_core' => false, 'sort_order' => 12],
            ['module_key' => 'treatments', 'module_name' => 'Traitements', 'description' => 'Plans de traitement et signes vitaux', 'is_core' => false, 'sort_order' => 13],
            ['module_key' => 'equipment', 'module_name' => 'Matériel', 'description' => 'Gestion équipements médicaux', 'is_core' => false, 'sort_order' => 14],
            ['module_key' => 'financial_dashboard', 'module_name' => 'Dashboard financier', 'description' => 'Analyses financières avancées', 'is_core' => false, 'sort_order' => 15],

            // PREMIUM EXCLUSIVE
            ['module_key' => 'waiting_queue', 'module_name' => 'File d\'attente', 'description' => 'Gestion de la file d\'attente patients', 'is_core' => false, 'sort_order' => 20],
            ['module_key' => 'pharmacy', 'module_name' => 'Pharmacie', 'description' => 'Gestion pharmacie, stocks et délivrance', 'is_core' => false, 'sort_order' => 21],
            ['module_key' => 'medical_documents', 'module_name' => 'Documents médicaux', 'description' => 'Gestion documents, images, résultats', 'is_core' => false, 'sort_order' => 22],
            ['module_key' => 'multi_location', 'module_name' => 'Multi-sites', 'description' => 'Gestion de plusieurs sites/établissements', 'is_core' => false, 'sort_order' => 23],
        ];

        foreach ($premiumModules as $module) {
            ModuleAccess::create([
                'subscription_plan_id' => $premium->id,
                'module_key' => $module['module_key'],
                'module_name' => $module['module_name'],
                'description' => $module['description'],
                'is_enabled' => true,
                'is_core' => $module['is_core'] ?? false,
                'sort_order' => $module['sort_order'],
            ]);
        }

        $this->command->info('Subscription plans and module accesses seeded successfully!');
        $this->command->info('Standard: ' . $standard->price_monthly/1000 . 'k Ar/mois - ' . count(array_filter($standardModules, fn($m) => $m['is_enabled'] ?? true)) . ' modules');
        $this->command->info('Premium: ' . $premium->price_monthly/1000 . 'k Ar/mois - ' . count($premiumModules) . ' modules');
    }
}