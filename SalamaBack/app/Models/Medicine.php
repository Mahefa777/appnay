<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Medicine extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'medicines';

    protected $fillable = [
        'nom',
        'prix',
        'quantite',
        'seuil_alerte',
        'date_expiration',
        'description',
    ];

    protected $casts = [
        'prix'            => 'decimal:2',
        'quantite'        => 'integer',
        'seuil_alerte'    => 'integer',
        'date_expiration' => 'date',
    ];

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

    public static function validationRules(): array
    {
        return [
            'nom'              => 'required|string|max:150',
            'prix'             => 'required|numeric|min:0',
            'quantite'         => 'required|integer|min:0',
            'seuil_alerte'     => 'required|integer|min:0',
            'date_expiration'  => 'nullable|date',
            'description'      => 'nullable|string|max:2000',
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
