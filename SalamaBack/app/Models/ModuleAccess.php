<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ModuleAccess extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $table = 'module_accesses';

    protected $fillable = [
        'subscription_plan_id',
        'module_key',
        'module_name',
        'description',
        'is_enabled',
        'is_core',
        'sort_order',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
        'is_core' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'subscription_plan_id');
    }

    public static function getModuleDefinitions(): array
    {
        return [
            'patients' => ['name' => 'Patients', 'description' => 'Gestion des patients et dossiers médicaux', 'core' => true],
            'consultations' => ['name' => 'Consultations', 'description' => 'Consultations médicales et prescriptions', 'core' => true],
            'appointments' => ['name' => 'Rendez-vous', 'description' => 'Planification et gestion des RDV', 'core' => true],
            'staff' => ['name' => 'Personnel', 'description' => 'Gestion du personnel médical et administratif', 'core' => true],
            'statistics' => ['name' => 'Statistiques', 'description' => 'Tableaux de bord et rapports', 'core' => true],
            'billing' => ['name' => 'Facturation', 'description' => 'Factures, paiements et assurances', 'core' => true],
            'settings' => ['name' => 'Paramètres', 'description' => 'Configuration du centre', 'core' => true],

            // Modules PREMIUM only (locked in Standard)
            'waiting_queue' => ['name' => 'File d\'attente', 'description' => 'Gestion de la file d\'attente patients', 'core' => false],
            'pharmacy' => ['name' => 'Pharmacie', 'description' => 'Gestion pharmacie, stocks et délivrance', 'core' => true],
            'medical_documents' => ['name' => 'Documents médicaux', 'description' => 'Gestion documents, images, résultats', 'core' => false],
            'multi_location' => ['name' => 'Multi-sites', 'description' => 'Gestion de plusieurs sites/établissements', 'core' => false],

            // Additional modules (available in both Standard and Premium)
            'registre_pf' => ['name' => 'Registre PF', 'description' => 'Registre planification familiale', 'core' => false],
            'registre_cpn' => ['name' => 'Registre CPN', 'description' => 'Registre consultation prénatale', 'core' => false],
            'laboratory' => ['name' => 'Laboratoire', 'description' => 'Examens laboratoire et résultats', 'core' => false],
            'treatments' => ['name' => 'Traitements', 'description' => 'Plans de traitement et signes vitaux', 'core' => false],
            'equipment' => ['name' => 'Matériel', 'description' => 'Gestion équipements médicaux', 'core' => false],
            'financial_dashboard' => ['name' => 'Dashboard financier', 'description' => 'Analyses financières avancées', 'core' => false],
        ];
    }

    public static function getCoreModules(): array
    {
        return array_filter(self::getModuleDefinitions(), fn($m) => $m['core']);
    }

    public static function getPremiumModules(): array
    {
        return array_filter(self::getModuleDefinitions(), fn($m) => !$m['core']);
    }

    /**
     * Modules toujours disponibles dans TOUS les plans (y compris abonnement expiré en période de grâce).
     * Ces modules ne peuvent jamais être bloqués par un plan.
     */
    public static function getAlwaysAvailableModules(): array
    {
        return [
            // Modules core (toujours actifs)
            'patients', 'consultations', 'appointments', 'staff',
            'statistics', 'billing', 'settings', 'pharmacy',
            // Modules disponibles dans tous les plans selon la config
            'registre_pf', 'registre_cpn', 'treatments', 'laboratory', 'equipment',
        ];
    }
}