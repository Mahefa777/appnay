<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Medicine extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'medicines';

    protected $fillable = [
        // French fields used by the current module
        'nom',
        'prix',
        'quantite',
        'seuil_alerte',
        'unite_vente',
        'plaquettes_par_boite',
        'comprimes_par_plaquette',
        'date_expiration',
        'description',

        // English fields used by older schema and seeders
        'name',
        'generic_name',
        'category',
        'dosage_form',
        'strength',
        'price',
        'stock_quantity',
        'min_stock_level',
        'manufacturer',
        'batch_number',
        'expiry_date',
        'requires_prescription',
        'is_active',
        'etablissement_id',
    ];

    protected $casts = [
        'prix'               => 'decimal:2',
        'price'              => 'decimal:2',
        'quantite'           => 'integer',
        'stock_quantity'     => 'integer',
        'seuil_alerte'       => 'integer',
        'min_stock_level'    => 'integer',
        'requires_prescription' => 'boolean',
        'is_active'          => 'boolean',
        'date_expiration'    => 'date',
        'expiry_date'        => 'date',
        'etablissement_id'   => 'integer',
    ];

    // Fallback getters to support records that use the English schema
    public function getNomAttribute($value)
    {
        return $value ?: $this->attributes['name'] ?? null;
    }

    public function setNomAttribute($value)
    {
        $this->attributes['nom'] = $value;
        $this->attributes['name'] = $value;
    }

    public function setNameAttribute($value)
    {
        $this->attributes['name'] = $value;
        $this->attributes['nom'] = $value;
    }

    public function getPrixAttribute($value)
    {
        return $value ?? $this->attributes['price'] ?? null;
    }

    public function setPrixAttribute($value)
    {
        $this->attributes['prix'] = $value;
        $this->attributes['price'] = $value;
    }

    public function setPriceAttribute($value)
    {
        $this->attributes['price'] = $value;
        $this->attributes['prix'] = $value;
    }

    public function getQuantiteAttribute($value)
    {
        return $value ?? $this->attributes['stock_quantity'] ?? null;
    }

    public function setQuantiteAttribute($value)
    {
        $this->attributes['quantite'] = $value;
        $this->attributes['stock_quantity'] = $value;
    }

    public function setStockQuantityAttribute($value)
    {
        $this->attributes['stock_quantity'] = $value;
        $this->attributes['quantite'] = $value;
    }

    public function getSeuilAlerteAttribute($value)
    {
        return $value ?? $this->attributes['min_stock_level'] ?? null;
    }

    public function setSeuilAlerteAttribute($value)
    {
        $this->attributes['seuil_alerte'] = $value;
        $this->attributes['min_stock_level'] = $value;
    }

    public function setMinStockLevelAttribute($value)
    {
        $this->attributes['min_stock_level'] = $value;
        $this->attributes['seuil_alerte'] = $value;
    }

    public function getDateExpirationAttribute($value)
    {
        $date = $value ?: $this->attributes['expiry_date'] ?? null;
        return $date ? \Carbon\Carbon::parse($date) : null;
    }

    public function setDateExpirationAttribute($value)
    {
        $this->attributes['date_expiration'] = $value;
        $this->attributes['expiry_date'] = $value;
    }

    public function setExpiryDateAttribute($value)
    {
        $this->attributes['expiry_date'] = $value;
        $this->attributes['date_expiration'] = $value;
    }

    // Vrai si stock en dessous du seuil
    public function getStockBasAttribute(): bool
    {
        return $this->quantite <= $this->seuil_alerte;
    }

    // Vrai si expiré
    public function getExpireAttribute(): bool
    {
        return $this->date_expiration && $this->date_expiration->isPast();
    }

    // Vrai si expire dans les 30 prochains jours
    public function getExpireBientotAttribute(): bool
    {
        return $this->date_expiration
            && !$this->date_expiration->isPast()
            && $this->date_expiration->diffInDays(now()) <= 30;
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function getValeurStockAttribute(): float
    {
        return ($this->quantite ?? 0) * ($this->prix ?? 0);
    }

    public static function validationRules(): array
    {
        return [
            'nom'                    => 'required|string|max:150',
            'prix'                   => 'required|numeric|min:0',
            'quantite'               => 'required|integer|min:0',
            'seuil_alerte'           => 'required|integer|min:0',
            'unite_vente'            => 'nullable|string|in:pieces,boite,plaquette,sachet,flacon',
            'plaquettes_par_boite'   => 'nullable|integer|min:1',
            'comprimes_par_plaquette' => 'nullable|integer|min:1',
            'date_expiration'        => 'nullable|date',
            'description'            => 'nullable|string|max:2000',
        ];
    }

    public static function validationRulesUpdate(): array
    {
        return array_map(
            fn($rule) => 'sometimes|' . $rule,
            self::validationRules()
        );
    }
}

