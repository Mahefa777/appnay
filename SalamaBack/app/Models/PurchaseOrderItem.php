<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PurchaseOrderItem extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $fillable = [
        'purchase_order_id', 'medicine_id', 'quantite_commandee', 'quantite_recue', 'prix_unitaire',
    ];

    protected $casts = [
        'quantite_commandee' => 'integer',
        'quantite_recue' => 'integer',
        'prix_unitaire' => 'decimal:2',
    ];

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class);
    }

    public function getTotalAttribute(): float
    {
        return $this->quantite_commandee * $this->prix_unitaire;
    }
}
