<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\BelongsToEtablissement;

/**
 * Modèle Rdv pour la gestion des rendez-vous (Agenda Médical)
 */
class Rdv extends Model
{
    use HasFactory, SoftDeletes, BelongsToEtablissement;

    protected $table = 'rdvs';

    /**
     * Les statuts possibles pour un rendez-vous selon le cahier des charges
     * - Planifié (Bleu)
     * - Confirmé (Vert)
     * - En salle d'attente (Jaune)
     * - Terminé (Gris)
     * - Annulé (Rouge)
     * - Absent (Rouge)
     */
    const STATUTS = [
        'planifié'   => 'Planifié',
        'confirmé'   => 'Confirmé',
        'en_attente' => "En salle d'attente",
        'terminé'    => 'Terminé',
        'annulé'     => 'Annulé',
        'absent'     => 'Absent',
        // Rétrocompatibilité
        'effectué'   => 'Terminé',
    ];

    /**
     * Les attributs mass-assignables
     */
    protected $fillable = [
        'etablissement_id',
        'id_patient',
        'id_utilisateur',
        'date_rdv',
        'heure_rdv',
        'duree_minutes',
        'motif',
        'salle',
        'prix',
        'statut_paiement',
        'priorite',
        'statut',
        'notes',
        'historique',
        'waiting_queue_id',
    ];

    /**
     * Les attributs castés
     */
    protected $casts = [
        'date_rdv'         => 'date',
        'heure_rdv'        => 'datetime:H:i:s',
        'duree_minutes'    => 'integer',
        'prix'             => 'decimal:2',
        'historique'       => 'array',
        'created_at'       => 'datetime',
        'updated_at'       => 'datetime',
        'deleted_at'       => 'datetime',
    ];

    /**
     * Obtenir le patient du rendez-vous
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir l'utilisateur (médecin ou praticien)
     */
    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'id_utilisateur');
    }

    /**
     * Obtenir l'établissement rattaché
     */
    public function etablissement(): BelongsTo
    {
        return $this->belongsTo(Etablissement::class, 'etablissement_id');
    }

    /**
     * Obtenir l'entrée en file d'attente associée (si envoyé en salle d'attente)
     */
    public function waitingQueue(): BelongsTo
    {
        return $this->belongsTo(WaitingQueue::class, 'waiting_queue_id');
    }

    /**
     * Obtenir le libellé du statut
     */
    public function getStatutLibelleAttribute(): string
    {
        return self::STATUTS[$this->statut] ?? ucfirst($this->statut);
    }

    /**
     * Obtenir le nom complet du patient
     */
    public function getPatientNomCompletAttribute(): ?string
    {
        return $this->patient?->nom_complet ?? ($this->patient ? ($this->patient->prenom . ' ' . $this->patient->nom) : null);
    }

    /**
     * Obtenir le nom complet du praticien
     */
    public function getUtilisateurNomCompletAttribute(): ?string
    {
        return $this->utilisateur?->nom_complet ?? ($this->utilisateur ? ($this->utilisateur->prenom . ' ' . $this->utilisateur->nom) : null);
    }

    /**
     * Date formatée
     */
    public function getDateFormateeAttribute(): string
    {
        return $this->date_rdv ? $this->date_rdv->format('d/m/Y') : '';
    }

    /**
     * Heure formatée HH:mm
     */
    public function getHeureFormateeAttribute(): string
    {
        return $this->heure_rdv ? $this->heure_rdv->format('H:i') : '';
    }

    /**
     * Couleur selon cahier des charges :
     * Planifié : bleu, Confirmé : vert, En salle d'attente : jaune, Terminé : gris, Annulé/Absent : rouge
     */
    public function getStatutCouleurAttribute(): string
    {
        return match ($this->statut) {
            'planifié'   => 'blue',
            'confirmé'   => 'green',
            'en_attente' => 'yellow',
            'terminé', 'effectué' => 'gray',
            'annulé', 'absent' => 'red',
            default      => 'gray',
        };
    }

    /**
     * Ajouter une entrée dans l'historique JSON du RDV
     */
    public function ajouterHistorique(string $action, ?string $commentaire = null, ?int $userId = null, ?string $userName = null): self
    {
        $historique = $this->historique ?? [];
        if (!is_array($historique)) {
            $historique = [];
        }

        $historique[] = [
            'action'      => $action,
            'commentaire' => $commentaire,
            'user_id'     => $userId,
            'user_name'   => $userName,
            'date'        => now()->toIso8601String(),
        ];

        $this->historique = $historique;
        return $this;
    }

    /**
     * Changer de statut avec traçabilité dans l'historique
     */
    public function changerStatut(string $nouveauStatut, ?string $commentaire = null, ?int $userId = null, ?string $userName = null): bool
    {
        $ancienStatut = $this->statut;
        $this->statut = $nouveauStatut;
        $this->ajouterHistorique(
            action: "Changement de statut : {$ancienStatut} → {$nouveauStatut}",
            commentaire: $commentaire,
            userId: $userId,
            userName: $userName
        );

        return $this->save();
    }

    public function confirmer(?string $commentaire = null, ?int $userId = null, ?string $userName = null): bool
    {
        return $this->changerStatut('confirmé', $commentaire, $userId, $userName);
    }

    public function marquerEnAttente(?string $commentaire = null, ?int $userId = null, ?string $userName = null): bool
    {
        return $this->changerStatut('en_attente', $commentaire, $userId, $userName);
    }

    public function terminer(?string $commentaire = null, ?int $userId = null, ?string $userName = null): bool
    {
        return $this->changerStatut('terminé', $commentaire, $userId, $userName);
    }

    public function annuler(?string $commentaire = null, ?int $userId = null, ?string $userName = null): bool
    {
        return $this->changerStatut('annulé', $commentaire, $userId, $userName);
    }

    public function marquerAbsent(?string $commentaire = null, ?int $userId = null, ?string $userName = null): bool
    {
        return $this->changerStatut('absent', $commentaire, $userId, $userName);
    }
}
