<?php

namespace App\Services;

use App\Models\BillingItem;
use App\Models\CareSession;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Exception;

class BillableItemService
{
    public function __construct(
        protected BillingCatalogService $catalogService,
        protected FinancialAuditService $auditService
    ) {}

    /**
     * Enregistrer un acte médical comme élément facturable unitaire de manière idempotente.
     * Le tarif est snapshoté côté serveur (le frontend n'envoie pas le prix).
     */
    public function registerAct(
        CareSession $session,
        Model $source,
        string $label,
        ?string $serviceCode = null,
        int $quantity = 1,
        ?float $customUnitPrice = null,
        ?string $sourceEvent = null,
        ?int $personnelId = null
    ): BillingItem {
        $etabId = $session->etablissement_id;
        $sourceType = get_class($source);
        $sourceId = $source->id;

        return DB::transaction(function () use (
            $session, $sourceType, $sourceId, $sourceEvent, $label,
            $serviceCode, $quantity, $customUnitPrice, $personnelId, $etabId
        ) {
            // Vérifier si un item existe déjà pour cette source (idempotence)
            $existing = BillingItem::where('etablissement_id', $etabId)
                ->where('source_type', $sourceType)
                ->where('source_id', $sourceId)
                ->where('source_event', $sourceEvent)
                ->first();

            if ($existing) {
                return $existing;
            }

            // Snapshot du prix : depuis le catalogue ou customUnitPrice si fourni (ex: pharmacie)
            $service = $serviceCode ? $this->catalogService->findService($serviceCode, $etabId) : null;
            $unitPrice = $customUnitPrice ?? ($service ? (float) $service->price : 0.0);
            $totalAmount = round($unitPrice * max(1, $quantity), 2);

            $userId = $personnelId ?? (auth()->user() ? auth()->user()->id : null);

            $billingItem = BillingItem::create([
                'etablissement_id' => $etabId,
                'session_id' => $session->id,
                'patient_id' => $session->patient_id,
                'service_id' => $service?->id,
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'source_event' => $sourceEvent,
                'label' => $label,
                'quantity' => max(1, $quantity),
                'unit_price' => $unitPrice,
                'total_amount' => $totalAmount,
                'status' => 'pending', // Par défaut 'pending'
                'created_by' => $userId,
            ]);

            $this->auditService->log(
                'billing_item.created',
                $billingItem,
                null,
                [
                    'label' => $label,
                    'unit_price' => $unitPrice,
                    'total_amount' => $totalAmount,
                    'status' => 'pending',
                ],
                'Enregistrement de prestation facturable'
            );

            return $billingItem;
        });
    }

    /**
     * Annuler un élément facturable.
     */
    public function cancel(BillingItem $item, string $reason, ?int $personnelId = null): BillingItem
    {
        if ($item->status === 'paid') {
            throw new Exception('Impossible d\'annuler directement un élément déjà payé.');
        }

        $oldStatus = $item->status;
        $userId = $personnelId ?? (auth()->user() ? auth()->user()->id : null);

        $item->update([
            'status' => 'cancelled',
            'cancelled_by' => $userId,
            'cancelled_at' => now(),
            'cancellation_reason' => $reason,
        ]);

        $this->auditService->log(
            'billing_item.cancelled',
            $item,
            ['status' => $oldStatus],
            ['status' => 'cancelled', 'reason' => $reason],
            $reason
        );

        return $item;
    }

    /**
     * Autoriser la gratuité d'un acte avec justification et trace.
     */
    public function grantFree(BillingItem $item, string $reason, int $authorizedBy): BillingItem
    {
        $oldValues = [
            'is_free' => $item->is_free,
            'total_amount' => $item->total_amount,
        ];

        $item->update([
            'is_free' => true,
            'free_reason' => $reason,
            'free_authorized_by' => $authorizedBy,
            'total_amount' => 0.00,
        ]);

        $this->auditService->log(
            'billing_item.free_granted',
            $item,
            $oldValues,
            ['is_free' => true, 'total_amount' => 0.00, 'reason' => $reason],
            $reason
        );

        return $item;
    }
}
