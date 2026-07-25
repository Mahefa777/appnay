<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Modèle Analyse pour la gestion des analyses médicales
 * 
 * @property int $id
 * @property \Carbon\Carbon $date_analyse
 * @property string $analyses
 * @property string $statut
 * @property string $medecin_prescripteur
 * @property string|null $renseignement_clinique
 * @property int|null $id_patient
 * @property float|null $prix
 * @property float|null $reste_a_payer
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Analyse extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    /**
     * Les statuts possibles pour une analyse
     */
    const STATUTS = [
        'en attente' => 'En attente',
        'payé' => 'Payé',
        'payé et reglé' => 'Payé et réglé',
        'annulé' => 'Annulé',
        'en cours' => 'En cours',
        'terminé' => 'Terminé'
    ];

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'date_analyse',
        'analyses',
        'statut',
        'medecin_prescripteur',
        'renseignement_clinique',
        'id_patient',
        'prix',
        'reste_a_payer',
        'created_by',
        'actif',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_analyse' => 'date',
        'prix' => 'decimal:2',
        'reste_a_payer' => 'decimal:2',
        'actif' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le patient de l'analyse
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir l'utilisateur qui a créé l'analyse
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'created_by');
    }

    /**
     * Obtenir les résultats de l'analyse
     */
    public function resultats(): HasMany
    {
        return $this->hasMany(ResultatAnalyse::class, 'id_analyse');
    }

    /**
     * Obtenir le dernier résultat de l'analyse
     */
    public function dernierResultat(): HasOne
    {
        return $this->hasOne(ResultatAnalyse::class, 'id_analyse')->latest();
    }

    /**
     * Obtenir le libellé du statut
     */
    public function getStatutLibelleAttribute(): string
    {
        return self::STATUTS[$this->statut] ?? 'Inconnu';
    }

    /**
     * Obtenir les informations du patient
     */
    public function getPatientNomCompletAttribute(): ?string
    {
        return $this->patient?->nom_complet;
    }

    /**
     * Obtenir l'âge du patient
     */
    public function getPatientAgeAttribute(): ?int
    {
        return $this->patient?->age;
    }

    /**
     * Obtenir le sexe du patient
     */
    public function getPatientSexeAttribute(): ?string
    {
        return $this->patient?->sexe;
    }

    /**
     * Obtenir le téléphone du patient
     */
    public function getPatientTelephoneAttribute(): ?string
    {
        return $this->patient?->phone;
    }

    /**
     * Obtenir la date formatée pour l'affichage
     */
    public function getDateFormateeAttribute(): string
    {
        return $this->date_analyse->format('d/m/Y');
    }

    /**
     * Obtenir le prix formaté en Ariary
     */
    public function getPrixFormateAttribute(): string
    {
        return number_format($this->prix, 0, '.', ' ') . ' Ar';
    }

    /**
     * Obtenir le reste à payer formaté en Ariary
     */
    public function getResteAPayerFormateAttribute(): string
    {
        return number_format($this->reste_a_payer, 0, '.', ' ') . ' Ar';
    }

    /**
     * Vérifier si l'analyse est payée
     */
    public function getEstPayeeAttribute(): bool
    {
        return in_array($this->statut, ['payé', 'payé et reglé']);
    }

    /**
     * Vérifier si l'analyse est en attente
     */
    public function getEstEnAttenteAttribute(): bool
    {
        return $this->statut === 'en attente';
    }

    /**
     * Vérifier si l'analyse est terminée
     */
    public function getEstTermineeAttribute(): bool
    {
        return $this->statut === 'terminé';
    }

    /**
     * Obtenir la couleur du statut pour l'affichage
     */
    public function getStatutCouleurAttribute(): string
    {
        $couleurs = [
            'en attente' => 'orange',
            'payé' => 'green',
            'payé et reglé' => 'green',
            'annulé' => 'red',
            'en cours' => 'blue',
            'terminé' => 'green'
        ];

        return $couleurs[$this->statut] ?? 'gray';
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'date_analyse' => 'required|date',
            'analyses' => 'required|string|max:255',
            'statut' => 'required|in:' . implode(',', array_keys(self::STATUTS)),
            'medecin_prescripteur' => 'required|string|max:255',
            'renseignement_clinique' => 'nullable|string|max:1000',
            'id_patient' => 'nullable|exists:patients,id',
            'prix' => 'nullable|numeric|min:0',
            'reste_a_payer' => 'nullable|numeric|min:0',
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
            'date_analyse' => 'sometimes|date',
            'analyses' => 'sometimes|string|max:255',
            'statut' => 'sometimes|in:' . implode(',', array_keys(self::STATUTS)),
            'medecin_prescripteur' => 'sometimes|string|max:255',
            'renseignement_clinique' => 'sometimes|string|max:1000',
            'id_patient' => 'sometimes|nullable|exists:patients,id',
            'prix' => 'sometimes|numeric|min:0',
            'reste_a_payer' => 'sometimes|numeric|min:0',
            'actif' => 'sometimes|boolean'
        ];
    }
}

