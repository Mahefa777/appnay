<?php

namespace App\Services;

use App\Models\Service;
use Illuminate\Database\Eloquent\Collection;

class BillingCatalogService
{
    public function __construct(
        protected FinancialAuditService $auditService
    ) {}

    /**
     * Trouver un tarif / service par son code ou son id pour un établissement.
     */
    public function findService(string|int $codeOrId, int $etablissementId): ?Service
    {
        if (is_numeric($codeOrId)) {
            return Service::where('etablissement_id', $etablissementId)
                ->where('id', $codeOrId)
                ->first();
        }

        return Service::where('etablissement_id', $etablissementId)
            ->where('code', $codeOrId)
            ->first();
    }

    /**
     * Obtenir le prix actuel d'un service (ou valeur par défaut si non configuré).
     */
    public function getPrice(string|int $codeOrId, int $etablissementId, float $default = 0.0): float
    {
        $service = $this->findService($codeOrId, $etablissementId);
        return $service ? (float) $service->price : $default;
    }

    /**
     * Liste des services pour la configuration du catalogue (Admin/Gérant).
     */
    public function listCatalog(int $etablissementId): Collection
    {
        return Service::where('etablissement_id', $etablissementId)
            ->orderBy('name')
            ->get();
    }

    /**
     * Mettre à jour le tarif d'un service avec traçabilité d'audit.
     */
    public function updatePrice(Service $service, float $newPrice, ?string $reason = null): Service
    {
        $oldPrice = $service->price;
        $service->price = $newPrice;
        $service->save();

        $this->auditService->log(
            'service.price_updated',
            $service,
            ['price' => $oldPrice],
            ['price' => $newPrice],
            $reason ?? 'Mise à jour du tarif catalogue'
        );

        return $service;
    }

    /**
     * Créer un service dans le catalogue.
     */
    public function createService(array $data): Service
    {
        $service = Service::create($data);

        $this->auditService->log(
            'service.created',
            $service,
            null,
            $service->toArray(),
            'Création de service au catalogue'
        );

        return $service;
    }
}
