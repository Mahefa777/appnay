<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Modèle Registre pour la gestion du registre médical
 * 
 * @property int $id
 * @property \Carbon\Carbon $rdv
 * @property string $reception
 * @property string|null $produit_et_ddr
 * @property \Carbon\Carbon|null $date_registre
 * @property int|null $id_patient
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Registre extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'rdv',
        'reception',
        'produit_et_ddr',
        'date_registre',
        'id_patient',
        'created_by',
        'actif',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'rdv' => 'date',
        'date_registre' => 'date',
        'actif' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le patient du registre
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir l'utilisateur qui a créé l'enregistrement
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
     * Obtenir la date formatée du RDV
     */
    public function getRdvFormateAttribute(): string
    {
        return $this->rdv->format('d/m/Y');
    }

    /**
     * Obtenir la date formatée du registre
     */
    public function getDateRegistreFormateeAttribute(): ?string
    {
        return $this->date_registre ? $this->date_registre->format('d/m/Y') : null;
    }

    /**
     * Vérifier si le RDV est aujourd'hui
     */
    public function getEstRdvAujourdhuiAttribute(): bool
    {
        return $this->rdv->isToday();
    }

    /**
     * Vérifier si le RDV est dans le passé
     */
    public function getEstRdvPasseAttribute(): bool
    {
        return $this->rdv->isPast();
    }

    /**
     * Vérifier si le RDV est dans le futur
     */
    public function getEstRdvFuturAttribute(): bool
    {
        return $this->rdv->isFuture();
    }

    /**
     * Obtenir le statut du RDV
     */
    public function getStatutRdvAttribute(): string
    {
        if ($this->est_rdv_aujourd'hui) {
            return 'Aujourd\'hui';
        }
        
        if ($this->est_rdv_futur) {
            return 'À venir';
        }
        
        return 'Passé';
    }

    /**
     * Obtenir la couleur du statut du RDV
     */
    public function getStatutRdvCouleurAttribute(): string
    {
        if ($this->est_rdv_aujourd'hui) {
            return 'orange';
        }
        
        if ($this->est_rdv_futur) {
            return 'blue';
        }
        
        return 'gray';
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'rdv' => 'required|date',
            'reception' => 'required|string|max:255',
            'produit_et_ddr' => 'nullable|string|max:1000',
            'date_registre' => 'nullable|date',
            'id_patient' => 'nullable|exists:patients,id',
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
            'rdv' => 'sometimes|date',
            'reception' => 'sometimes|string|max:255',
            'produit_et_ddr' => 'sometimes|string|max:1000',
            'date_registre' => 'sometimes|date',
            'id_patient' => 'sometimes|nullable|exists:patients,id',
            'actif' => 'sometimes|boolean'
        ];
    }
}
