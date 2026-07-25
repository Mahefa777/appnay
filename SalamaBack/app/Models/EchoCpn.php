<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Modèle EchoCpn pour la gestion des échographies et consultations prénatales
 * 
 * @property int $id
 * @property int $id_patient
 * @property string $rdv_cpn
 * @property \Carbon\Carbon $ddr
 * @property \Carbon\Carbon $dpa_cpn
 * @property \Carbon\Carbon $dpa_echo
 * @property string|null $rdv_echo
 * @property string|null $sa
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class EchoCpn extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'echo_cpn';

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'id_patient',
        'rdv_cpn',
        'ddr',
        'dpa_cpn',
        'dpa_echo',
        'rdv_echo',
        'sa',
        'created_by',
        'actif',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'ddr' => 'date',
        'dpa_cpn' => 'date',
        'dpa_echo' => 'date',
        'actif' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le patient de l'écho CPN
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir l'utilisateur qui a créé l'écho CPN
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
     * Calculer les semaines d'aménorrhée actuelles
     */
    public function getSemainesActuellesAttribute(): ?int
    {
        if (!$this->ddr) {
            return null;
        }
        
        return $this->ddr->diffInWeeks(now());
    }

    /**
     * Calculer les jours d'aménorrhée actuels
     */
    public function getJoursActuelsAttribute(): ?int
    {
        if (!$this->ddr) {
            return null;
        }
        
        return $this->ddr->diffInDays(now()) % 7;
    }

    /**
     * Obtenir le terme formaté (ex: "32 SA + 4 jours")
     */
    public function getTermeActuelAttribute(): ?string
    {
        $semaines = $this->semaines_actuelles;
        $jours = $this->jours_actuels;
        
        if ($semaines === null || $jours === null) {
            return null;
        }
        
        return "{$semaines} SA + {$jours} jours";
    }

    /**
     * Calculer le nombre de semaines restantes jusqu'à l'accouchement
     */
    public function getSemainesRestantesAttribute(): ?int
    {
        if (!$this->dpa_cpn) {
            return null;
        }
        
        return max(0, now()->diffInWeeks($this->dpa_cpn));
    }

    /**
     * Obtenir la date formatée DDR
     */
    public function getDdrFormateeAttribute(): string
    {
        return $this->ddr->format('d/m/Y');
    }

    /**
     * Obtenir la date formatée DPA CPN
     */
    public function getDpaCpnFormateeAttribute(): string
    {
        return $this->dpa_cpn->format('d/m/Y');
    }

    /**
     * Obtenir la date formatée DPA Écho
     */
    public function getDpaEchoFormateeAttribute(): string
    {
        return $this->dpa_echo->format('d/m/Y');
    }

    /**
     * Vérifier si la DPA est proche (dans les 4 semaines)
     */
    public function getDpaProcheAttribute(): bool
    {
        if (!$this->dpa_cpn) {
            return false;
        }
        
        return now()->diffInWeeks($this->dpa_cpn) <= 4;
    }

    /**
     * Vérifier si le terme est dépassé
     */
    public function getTermeDepasseAttribute(): bool
    {
        if (!$this->dpa_cpn) {
            return false;
        }
        
        return now()->gt($this->dpa_cpn);
    }

    /**
     * Obtenir le statut de la grossesse
     */
    public function getStatutGrossesseAttribute(): string
    {
        if ($this->terme_depasse) {
            return 'Terme dépassé';
        }
        
        if ($this->dpa_proche) {
            return 'Terme proche';
        }
        
        $semaines = $this->semaines_actuelles;
        
        if ($semaines === null) {
            return 'Inconnu';
        }
        
        if ($semaines < 12) {
            return 'Premier trimestre';
        }
        
        if ($semaines < 28) {
            return 'Deuxième trimestre';
        }
        
        return 'Troisième trimestre';
    }

    /**
     * Calculer la DPA automatiquement selon la règle de Naegele
     */
    public function calculerDpa(): \Carbon\Carbon
    {
        return $this->ddr->copy()->addDays(280);
    }

    /**
     * Mettre à jour la DPA selon la règle de Naegele
     */
    public function mettreAJourDpa(): bool
    {
        $this->dpa_cpn = $this->calculerDpa();
        $this->dpa_echo = $this->calculerDpa();
        return $this->save();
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
            'rdv_cpn' => 'required|string|max:255',
            'ddr' => 'required|date',
            'dpa_cpn' => 'required|date|after_or_equal:ddr',
            'dpa_echo' => 'required|date|after_or_equal:ddr',
            'rdv_echo' => 'nullable|string|max:255',
            'sa' => 'nullable|string|max:50',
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
            'rdv_cpn' => 'sometimes|string|max:255',
            'ddr' => 'sometimes|date',
            'dpa_cpn' => 'sometimes|date|after_or_equal:ddr',
            'dpa_echo' => 'sometimes|date|after_or_equal:ddr',
            'rdv_echo' => 'sometimes|string|max:255',
            'sa' => 'sometimes|string|max:50',
            'actif' => 'sometimes|boolean'
        ];
    }
}

