<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Modèle ResultatAnalyse pour la gestion des résultats d'analyses
 * 
 * @property int $id
 * @property int $id_patient
 * @property int $id_analyse
 * @property string|null $resultat
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class ResultatAnalyse extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'resultats_analyses';

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'id_patient',
        'id_analyse',
        'resultat',
        'created_by',
        'actif',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'actif' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le patient du résultat
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir l'analyse du résultat
     */
    public function analyse(): BelongsTo
    {
        return $this->belongsTo(Analyse::class, 'id_analyse');
    }

    /**
     * Obtenir l'utilisateur qui a créé le résultat
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'created_by');
    }

    /**
     * Obtenir les informations du patient
     */
    public function getPatientNomCompletAttribute(): ?string
    {
        return $this->patient?->nom_complet;
    }

    /**
     * Obtenir le nom de l'analyse
     */
    public function getAnalyseNomAttribute(): ?string
    {
        return $this->analyse?->analyses;
    }

    /**
     * Obtenir la date de l'analyse
     */
    public function getAnalyseDateAttribute(): ?\Carbon\Carbon
    {
        return $this->analyse?->date_analyse;
    }

    /**
     * Obtenir la date formatée de l'analyse
     */
    public function getAnalyseDateFormateeAttribute(): ?string
    {
        return $this->analyse_date ? $this->analyse_date->format('d/m/Y') : null;
    }

    /**
     * Vérifier si le résultat est présent
     */
    public function getEstResultatPresentAttribute(): bool
    {
        return !empty($this->resultat);
    }

    /**
     * Obtenir un extrait du résultat (100 caractères)
     */
    public function getResultatExtraitAttribute(): ?string
    {
        if (!$this->resultat) {
            return null;
        }
        
        return strlen($this->resultat) > 100 ? substr($this->resultat, 0, 100) . '...' : $this->resultat;
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'id_patient' => 'required|exists:patients,id',
            'id_analyse' => 'required|exists:analyses,id',
            'resultat' => 'nullable|string|max:5000',
            'actif' => 'boolean'
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     *
     * @return array
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'id_patient' => 'sometimes|exists:patients,id',
            'id_analyse' => 'sometimes|exists:analyses,id',
            'resultat' => 'sometimes|string|max:5000',
            'actif' => 'sometimes|boolean'
        ];
    }
}

