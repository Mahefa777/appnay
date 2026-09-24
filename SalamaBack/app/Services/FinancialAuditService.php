<?php

namespace App\Services;

use App\Models\FinancialAuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Request;

class FinancialAuditService
{
    /**
     * Enregistrer une trace d'audit financier.
     */
    public function log(
        string $action,
        Model $auditable,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?string $reason = null,
        ?int $userId = null,
        ?int $etablissementId = null
    ): FinancialAuditLog {
        $user = auth()->user();
        
        $resolvedUserId = $userId ?? ($user ? $user->id : null);
        $resolvedEtabId = $etablissementId ?? ($user->etablissement_id ?? $auditable->etablissement_id ?? 1);

        return FinancialAuditLog::create([
            'etablissement_id' => $resolvedEtabId,
            'user_type' => $user ? (new \ReflectionClass($user))->getShortName() : 'system',
            'user_id' => $resolvedUserId,
            'action' => $action,
            'auditable_type' => get_class($auditable),
            'auditable_id' => $auditable->id,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'reason' => $reason,
            'ip_address' => Request::ip(),
            'created_at' => now(),
        ]);
    }
}
