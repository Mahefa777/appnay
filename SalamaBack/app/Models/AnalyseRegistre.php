<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AnalyseRegistre extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'analyses_registre';

    protected $fillable = [
        'date_analyse',
        'nom',
        'prenom',
        'age',
        'adresse',
        'telephone',
        'statut_paiement',
    ];

    protected $casts = [
        'date_analyse' => 'date',
        'age' => 'integer',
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
            'date_analyse' => 'nullable|date|before_or_equal:today',
            'nom' => 'required|string|max:150',
            'prenom' => 'required|string|max:150',
            'age' => 'nullable|integer|min:0|max:150',
            'adresse' => 'nullable|string|max:255',
            'telephone' => 'nullable|string|max:20',
            'statut_paiement' => 'nullable|in:recu,paye,non_paye',
            'examens' => 'required|array|min:1',
            'examens.*.nom_examen' => 'required|string|max:200',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'date_analyse' => 'required|date',
            'nom' => 'required|string|max:150',
            'prenom' => 'required|string|max:150',
            'age' => 'nullable|integer|min:0|max:150',
            'adresse' => 'nullable|string|max:255',
            'telephone' => 'nullable|string|max:20',
            'statut_paiement' => 'required|in:recu,paye,non_paye',
            'examens' => 'required|array|min:1',
            'examens.*.nom_examen' => 'required|string|max:200',
        ];
    }

    /**
     * Relation avec les examens
     */
    public function examens()
    {
        return $this->hasMany(AnalyseRegistreExamen::class, 'analyse_registre_id');
    }

    /**
     * Accesseur pour le nom complet
     */
    public function getNomCompletAttribute(): string
    {
        return "{$this->nom} {$this->prenom}";
    }

    /**
     * Scope pour filtrer par statut de paiement
     */
    public function scopeByStatutPaiement($query, $statut)
    {
        if ($statut) {
            return $query->where('statut_paiement', $statut);
        }
        return $query;
    }

    /**
     * Scope pour filtrer par date
     */
    public function scopeByDate($query, $date)
    {
        if ($date) {
            return $query->where('date_analyse', $date);
        }
        return $query;
    }
}

