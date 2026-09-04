<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class StockMovement extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $table = 'stock_movements';

    protected $fillable = [
        'medicine_id',
        'type',
        'quantite',
        'stock_avant',
        'stock_apres',
        'motif',
        'reference_type',
        'reference_id',
        'personnel_id',
        'etablissement_id',
    ];

    protected $casts = [
        'quantite' => 'integer',
        'stock_avant' => 'integer',
        'stock_apres' => 'integer',
    ];

    const TYPES = [
        'entree' => 'Entrée',
        'sortie' => 'Sortie',
        'ajustement' => 'Ajustement',
        'commande' => 'Commande fournisseur',
        'transfert' => 'Transfert',
        'inventaire' => 'Inventaire',
        'dispensation' => 'Dispensation',
    ];

    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class);
    }

    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class);
    }

    public function etablissement(): BelongsTo
    {
        return $this->belongsTo(Etablissement::class);
    }

    public function reference(): MorphTo
    {
        return $this->morphTo();
    }

    public function scopeEntree($query)
    {
        return $query->where('type', 'entree');
    }

    public function scopeSortie($query)
    {
        return $query->where('type', 'sortie');
    }

    public function scopeRecents($query, $limit = 20)
    {
        return $query->orderBy('created_at', 'desc')->limit($limit);
    }

    public function scopeByMedicine($query, $medicineId)
    {
        return $query->where('medicine_id', $medicineId);
    }

    public function getTypeLibelleAttribute(): string
    {
        return self::TYPES[$this->type] ?? $this->type;
    }

    public function getEstEntreeAttribute(): bool
    {
        return $this->stock_apres > $this->stock_avant;
    }

    public function getEstSortieAttribute(): bool
    {
        return $this->stock_apres < $this->stock_avant;
    }
}

