<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class MaterielComposant extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'materiel_composant';

    protected $fillable = [
        'materiel_id',
        'nom_composant',
        'quantite',
        'observation',
    ];

    protected $casts = [
        'materiel_id' => 'integer',
        'quantite' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Règles de validation pour la création
     */
    public static function validationRules(): array
    {
        return [
            'materiel_id' => 'required|integer|exists:materiel,id',
            'nom_composant' => 'required|string|max:200',
            'quantite' => 'nullable|integer|min:0|max:65535',
            'observation' => 'nullable|string|max:255',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'materiel_id' => 'required|integer|exists:materiel,id',
            'nom_composant' => 'required|string|max:200',
            'quantite' => 'nullable|integer|min:0|max:65535',
            'observation' => 'nullable|string|max:255',
        ];
    }

    /**
     * Relation avec le matériel parent (ensemble)
     */
    public function materiel()
    {
        return $this->belongsTo(Materiel::class, 'materiel_id');
    }

    /**
     * Accesseur pour le libellé formaté du composant
     */
    public function getLibelleAttribute(): string
    {
        $libelle = $this->nom_composant;
        if ($this->observation) {
            $libelle .= " ({$this->observation})";
        }
        return $libelle;
    }
}

