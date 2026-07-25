<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Materiel extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'materiel';

    protected $fillable = [
        'nom',
        'quantite',
        'categorie',
        'observation',
        'est_ensemble',
    ];

    protected $casts = [
        'quantite' => 'integer',
        'est_ensemble' => 'boolean',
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
            'nom' => 'required|string|max:150',
            'quantite' => 'nullable|integer|min:0|max:65535',
            'categorie' => 'nullable|string|max:100',
            'observation' => 'nullable|string|max:255',
            'est_ensemble' => 'nullable|boolean',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'nom' => 'required|string|max:150',
            'quantite' => 'nullable|integer|min:0|max:65535',
            'categorie' => 'nullable|string|max:100',
            'observation' => 'nullable|string|max:255',
            'est_ensemble' => 'nullable|boolean',
        ];
    }

    /**
     * Relation avec les composants (si c'est un ensemble)
     */
    public function composants()
    {
        return $this->hasMany(MaterielComposant::class, 'materiel_id');
    }

    /**
     * Accesseur pour le libellé formaté de l'ensemble
     */
    public function getLibelleAttribute(): string
    {
        $libelle = $this->nom;
        if ($this->observation) {
            $libelle .= " ({$this->observation})";
        }
        return $libelle;
    }

    /**
     * Scope pour filtrer par catégorie
     */
    public function scopeByCategorie($query, $categorie)
    {
        if ($categorie) {
            return $query->where('categorie', $categorie);
        }
        return $query;
    }

    /**
     * Scope pour filtrer les ensembles
     */
    public function scopeEnsembles($query)
    {
        return $query->where('est_ensemble', true);
    }

    /**
     * Scope pour filtrer les équipements simples
     */
    public function scopeSimples($query)
    {
        return $query->where('est_ensemble', false);
    }
}

