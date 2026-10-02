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
     *
     * Ordre de résolution : tarif propre à l'établissement, puis catalogue
     * standard de référence (`etablissement_id` NULL). Sans ce repli, un
     * établissement qui n'a pas encore configuré ses tarifs produisait un
     * montant automatique de 0 — une prestation « facturée » à zéro.
     */
    public function findService(string|int $codeOrId, int $etablissementId): ?Service
    {
        // Le modèle `Service` porte une portée globale d'établissement (celle de
        // l'utilisateur connecté). Elle s'ajoutait à notre filtre et rendait la
        // recherche impossible dès que les deux identités différaient : on
        // désactive la portée, l'établissement visé est déjà explicite ici.
        $base = static fn () => Service::withoutGlobalScope('etablissement');

        if (is_numeric($codeOrId)) {
            $service = $base()->where('etablissement_id', $etablissementId)
                ->where('id', $codeOrId)
                ->first();

            return $service ?: $base()->whereNull('etablissement_id')->where('id', $codeOrId)->first();
        }

        $service = $base()->where('etablissement_id', $etablissementId)
            ->where('code', $codeOrId)
            ->first();

        return $service ?: $base()->whereNull('etablissement_id')->where('code', $codeOrId)->first();
    }

    /**
     * Retrouver un tarif à partir d'un libellé libre saisi par le praticien
     * (« NFS », « Glycémie », « ECBU »…). La comparaison ignore la casse, les
     * accents et la ponctuation, puis accepte qu'un libellé soit contenu dans
     * le nom du catalogue (ou l'inverse).
     */
    public function findServiceByLabel(string $label, int $etablissementId): ?Service
    {
        $recherche = $this->normaliser($label);
        if ($recherche === '') {
            return null;
        }

        // Les tarifs propres à l'établissement passent avant le catalogue standard.
        // Portée globale désactivée : c'est l'établissement demandé qui fait foi.
        $services = Service::withoutGlobalScope('etablissement')
            ->where(function ($q) use ($etablissementId) {
                $q->where('etablissement_id', $etablissementId)->orWhereNull('etablissement_id');
            })
            ->orderByRaw('CASE WHEN etablissement_id IS NULL THEN 1 ELSE 0 END')
            ->get();

        foreach ($services as $service) {
            if ($this->normaliser((string) $service->code) === $recherche) {
                return $service;
            }
        }

        foreach ($services as $service) {
            if ($this->normaliser((string) $service->name) === $recherche) {
                return $service;
            }
        }

        foreach ($services as $service) {
            $nom = $this->normaliser((string) $service->name);
            if ($nom !== '' && (str_contains($nom, $recherche) || str_contains($recherche, $nom))) {
                return $service;
            }
        }

        return null;
    }

    /** Minuscules, sans accent ni ponctuation, pour comparer des libellés. */
    private function normaliser(string $valeur): string
    {
        $valeur = mb_strtolower(trim($valeur));

        return trim(preg_replace('/[^\p{L}\p{N}]+/u', ' ', $valeur) ?? '');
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

    /**
     * Supprimer un service du catalogue (soft delete : l'historique de
     * facturation reste intact, les billing_items conservent leur lien).
     */
    public function deleteService(Service $service): void
    {
        $snapshot = $service->toArray();

        $service->delete();

        $this->auditService->log(
            'service.deleted',
            $service,
            $snapshot,
            null,
            'Suppression de la prestation du catalogue tarifaire'
        );
    }
}
