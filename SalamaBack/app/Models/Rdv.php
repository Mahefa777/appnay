<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Modèle Rdv pour la gestion des rendez-vous
 * 
 * @property int $id
 * @property int $id_patient
 * @property int $id_utilisateur
 * @property \Carbon\Carbon $date_rdv
 * @property \Carbon\Carbon $heure_rdv
 * @property string $motif
 * @property string $statut
 * @property string|null $notes
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Rdv extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * Les statuts possibles pour un rendez-vous
     */
    const STATUTS = [
        'planifié' => 'Planifié',
        'confirmé' => 'Confirmé',
        'annulé' => 'Annulé',
        'effectué' => 'Effectué'
    ];

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'id_patient',
        'id_utilisateur',
        // Renseigné par le contrôleur lors de la création : sans cette colonne,
        // le rendez-vous était enregistré sans rattachement et restait invisible.
        'etablissement_id',
        'date_rdv',
        'heure_rdv',
        'motif',
        'statut',
        'notes',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_rdv' => 'date',
        'heure_rdv' => 'datetime:H:i:s',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le patient du rendez-vous
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir l'utilisateur (médecin) du rendez-vous
     */
    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'id_utilisateur');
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
     * Obtenir le nom complet de l'utilisateur (médecin)
     */
    public function getUtilisateurNomCompletAttribute(): ?string
    {
        return $this->utilisateur?->nom_complet;
    }

    /**
     * Obtenir la date formatée pour l'affichage
     */
    public function getDateFormateeAttribute(): string
    {
        return $this->date_rdv->format('d/m/Y');
    }

    /**
     * Obtenir l'heure formatée pour l'affichage
     */
    public function getHeureFormateeAttribute(): string
    {
        return $this->heure_rdv->format('H:i');
    }

    /**
     * Obtenir la date et heure complètes formatées
     */
    public function getDateTimeFormateAttribute(): string
    {
        return $this->date_formatee . ' à ' . $this->heure_formatee;
    }

    /**
     * Vérifier si le rendez-vous est aujourd'hui
     */
    public function getEstAujourdhuiAttribute(): bool
    {
        return $this->date_rdv->isToday();
    }

    /**
     * Vérifier si le rendez-vous est dans le passé
     */
    public function getEstPasseAttribute(): bool
    {
        $dateTime = $this->date_rdv->copy()->setTimeFromTimeString($this->heure_rdv->format('H:i:s'));
        return now()->gt($dateTime);
    }

    /**
     * Vérifier si le rendez-vous est dans le futur
     */
    public function getEstFuturAttribute(): bool
    {
        return !$this->est_passe;
    }

    /**
     * Vérifier si le rendez-vous est à venir (dans les 24h)
     */
    public function getEstAVenirAttribute(): bool
    {
        $dateTime = $this->date_rdv->copy()->setTimeFromTimeString($this->heure_rdv->format('H:i:s'));
        $diffInHours = now()->diffInHours($dateTime, false);
        
        return $diffInHours > 0 && $diffInHours <= 24;
    }

    /**
     * Obtenir la couleur du statut pour l'affichage
     */
    public function getStatutCouleurAttribute(): string
    {
        $couleurs = [
            'planifié' => 'blue',
            'confirmé' => 'green',
            'annulé' => 'red',
            'effectué' => 'gray'
        ];

        return $couleurs[$this->statut] ?? 'gray';
    }

    /**
     * Obtenir la couleur de la date pour l'affichage
     */
    public function getDateCouleurAttribute(): string
    {
        if ($this->est_aujourdhui) {
            return 'orange';
        }
        
        if ($this->est_a_venir) {
            return 'blue';
        }
        
        if ($this->est_passe) {
            return 'gray';
        }
        
        return 'black';
    }

    /**
     * Obtenir le statut temporel du rendez-vous
     */
    public function getStatutTemporelAttribute(): string
    {
        if ($this->est_aujourdhui) {
            return 'Aujourd\'hui';
        }
        
        if ($this->est_a_venir) {
            return 'Bientôt';
        }
        
        if ($this->est_passe) {
            return 'Passé';
        }
        
        return 'Futur';
    }

    /**
     * Annuler le rendez-vous
     */
    public function annuler(): bool
    {
        $this->statut = 'annulé';
        return $this->save();
    }

    /**
     * Confirmer le rendez-vous
     */
    public function confirmer(): bool
    {
        $this->statut = 'confirmé';
        return $this->save();
    }

    /**
     * Marquer comme effectué
     */
    public function effectuer(): bool
    {
        $this->statut = 'effectué';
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
            'id_utilisateur' => 'required|exists:personnel,id',
            'date_rdv' => 'required|date|after_or_equal:today',
            'heure_rdv' => 'required|date_format:H:i:s',
            'motif' => 'required|string|max:1000',
            'statut' => 'required|in:' . implode(',', array_keys(self::STATUTS)),
            'notes' => 'nullable|string|max:2000'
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
            'id_utilisateur' => 'sometimes|exists:personnel,id',
            'date_rdv' => 'sometimes|date|after_or_equal:today',
            'heure_rdv' => 'sometimes|date_format:H:i:s',
            'motif' => 'sometimes|string|max:1000',
            'statut' => 'sometimes|in:' . implode(',', array_keys(self::STATUTS)),
            'notes' => 'sometimes|string|max:2000'
        ];
    }
}
