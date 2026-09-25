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
        'session_id',
        'patient_id',
        'date_analyse',
        'nom',
        'prenom',
        'age',
        'sexe',
        'adresse',
        'telephone',
        'statut_paiement',
        'montant',
        'medecin_prescripteur',
        'renseignement_clinique',
        'type_analyse',
        'technicien',
        'conclusion',
    ];

    protected $casts = [
        'date_analyse' => 'date',
        'age' => 'integer',
        'patient_id' => 'integer',
        'montant' => 'decimal:2',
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
            'patient_id' => 'nullable|integer|exists:patients,id',
            'nom' => 'required|string|max:150',
            'prenom' => 'required|string|max:150',
            'age' => 'nullable|integer|min:0|max:150',
            'sexe' => 'nullable|string|max:10',
            'adresse' => 'nullable|string|max:255',
            'telephone' => 'nullable|string|max:20',
            'statut_paiement' => 'nullable|in:recu,paye,non_paye',
            'montant' => 'nullable|numeric|min:0',
            'medecin_prescripteur' => 'nullable|string|max:150',
            'renseignement_clinique' => 'nullable|string',
            'type_analyse' => 'nullable|string|max:150',
            'technicien' => 'nullable|string|max:150',
            'conclusion' => 'nullable|string',
            'examens' => 'nullable|array',
            'examens.*.nom_examen' => 'nullable|string|max:200',
            'examens.*.resultat' => 'nullable|string',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'date_analyse' => 'required|date',
            'patient_id' => 'nullable|integer|exists:patients,id',
            'nom' => 'required|string|max:150',
            'prenom' => 'required|string|max:150',
            'age' => 'nullable|integer|min:0|max:150',
            'sexe' => 'nullable|string|max:10',
            'adresse' => 'nullable|string|max:255',
            'telephone' => 'nullable|string|max:20',
            'statut_paiement' => 'required|in:recu,paye,non_paye',
            'montant' => 'nullable|numeric|min:0',
            'medecin_prescripteur' => 'nullable|string|max:150',
            'renseignement_clinique' => 'nullable|string',
            'type_analyse' => 'nullable|string|max:150',
            'technicien' => 'nullable|string|max:150',
            'conclusion' => 'nullable|string',
            'examens' => 'nullable|array',
            'examens.*.nom_examen' => 'nullable|string|max:200',
            'examens.*.resultat' => 'nullable|string',
        ];
    }

    /**
     * Règles de validation pour la mise à jour des résultats uniquement
     */
    public static function validationRulesResults(): array
    {
        return [
            'medecin_prescripteur' => 'nullable|string|max:150',
            'renseignement_clinique' => 'nullable|string',
            'type_analyse' => 'nullable|string|max:150',
            'technicien' => 'nullable|string|max:150',
            'conclusion' => 'nullable|string',
            'examens' => 'nullable|array',
            'examens.*.id' => 'nullable|integer',
            'examens.*.nom_examen' => 'nullable|string|max:200',
            'examens.*.resultat' => 'nullable|string',
        ];
    }

    /**
     * Relation avec les examens
     */
    public function examens()
    {
        return $this->hasMany(AnalyseRegistreExamen::class, 'analyse_registre_id');
    }

    public function patient()
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    public function careSession()
    {
        return $this->belongsTo(CareSession::class, 'session_id');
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

