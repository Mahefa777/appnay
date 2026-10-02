<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Staff extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;
    use \App\Traits\NormalizesNames;

    /** Normalisation automatique des noms du personnel (schema anglais). */
    protected $nameFields = ['first_name' => 'title', 'last_name' => 'upper'];

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'role',
        'specialization',
        'license_number',
        'hire_date',
        'salary',
        'address',
        'status',
        'working_hours',
        'etablissement_id'
    ];

    protected $casts = [
        'hire_date' => 'date',
        'salary' => 'decimal:2',
        'working_hours' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    public function getFullNameAttribute()
    {
        return "{$this->first_name} {$this->last_name}";
    }

    /**
     * Obtenir les pharmacies gérées par ce pharmacien
     */
    public function pharmacies()
    {
        return $this->hasMany(Pharmacy::class, 'pharmacien_id');
    }

    /**
     * Vérifier si ce personnel est un pharmacien
     */
    public function getIsPharmacienAttribute(): bool
    {
        return strtolower($this->role) === 'pharmacien';
    }

    /**
     * Scope pour filtrer les pharmaciens
     */
    public function scopePharmaciens($query)
    {
        return $query->where('role', 'pharmacien');
    }

    /**
     * Scope pour filtrer le personnel actif
     */
    public function scopeActif($query)
    {
        return $query->where('status', 'actif');
    }

    /**
     * Obtenir les pharmaciens disponibles
     * Correction : les scopes s'appellent sur le query builder, pas en statique directe
     */
    public static function getPharmaciensDisponibles()
    {
        return self::where('role', 'pharmacien')
            ->where('status', 'actif')
            ->get();
    }
}
