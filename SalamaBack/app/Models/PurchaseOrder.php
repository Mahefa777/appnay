<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseOrder extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'supplier_id', 'reference', 'statut', 'date_commande', 'date_reception',
        'total_ht', 'total_ttc', 'notes', 'personnel_id', 'etablissement_id',
    ];

    protected $casts = [
        'date_commande' => 'date',
        'date_reception' => 'date',
        'total_ht' => 'decimal:2',
        'total_ttc' => 'decimal:2',
    ];

    const STATUTS = [
        'brouillon' => 'Brouillon',
        'valide' => 'Validée',
        'recu' => 'Reçue',
        'annule' => 'Annulée',
    ];

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class);
    }

    public function getStatutLibelleAttribute(): string
    {
        return self::STATUTS[$this->statut] ?? $this->statut;
    }

    public static function validationRules(): array
    {
        return [
            'supplier_id' => 'nullable|exists:suppliers,id',
            'date_commande' => 'required|date',
            'notes' => 'nullable|string|max:2000',
            'items' => 'required|array|min:1',
            'items.*.medicine_id' => 'required|exists:medicines,id',
            'items.*.quantite_commandee' => 'required|integer|min:1',
            'items.*.prix_unitaire' => 'required|numeric|min:0',
        ];
    }
}
