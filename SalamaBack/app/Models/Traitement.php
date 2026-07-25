<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Modèle Traitement pour la gestion des traitements médicaux
 * 
 * @property int $id
 * @property int|null $id_patient
 * @property int|null $medicament
 * @property \Carbon\Carbon $date
 * @property int|null $nbr_jours
 * @property int|null $qte
 * @property string|null $heure_prise
 * @property bool $fait
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Traitement extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'id_patient',
        'medicament',
        'date',
        'nbr_jours',
        'qte',
        'heure_prise',
        'fait',
        'created_by',
        'actif',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'nbr_jours' => 'integer',
        'qte' => 'integer',
        'fait' => 'boolean',
        'actif' => 'boolean',
        'date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le patient du traitement
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'id_patient');
    }

    /**
     * Obtenir le médicament du traitement
     */
    public function medicamentObj(): BelongsTo
    {
        return $this->belongsTo(Medicament::class, 'medicament');
    }

    /**
     * Obtenir l'utilisateur qui a créé le traitement
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'created_by');
    }

    /**
     * Obtenir le nom du médicament
     */
    public function getMedicamentNomAttribute(): ?string
    {
        return $this->medicamentObj?->nom;
    }

    /**
     * Obtenir la forme du médicament
     */
    public function getMedicamentFormeAttribute(): ?string
    {
        return $this->medicamentObj?->forme;
    }

    /**
     * Obtenir le dosage du médicament
     */
    public function getMedicamentDosageAttribute(): ?string
    {
        return $this->medicamentObj?->dosage;
    }

    /**
     * Obtenir le stock actuel du médicament
     */
    public function getMedicamentStockAttribute(): ?int
    {
        return $this->medicamentObj?->stock;
    }

    /**
     * Obtenir les informations du patient
     */
    public function getPatientNomCompletAttribute(): ?string
    {
        return $this->patient?->nom_complet;
    }

    /**
     * Obtenir la date formatée pour l'affichage
     */
    public function getDateFormateeAttribute(): string
    {
        return $this->date->format('d/m/Y');
    }

    /**
     * Obtenir la description complète du traitement
     */
    public function getDescriptionAttribute(): string
    {
        $description = $this->medicament_nom ?? 'Médicament inconnu';
        
        if ($this->dosage) {
            $description .= " ({$this->dosage})";
        }
        
        if ($this->nbr_jours) {
            $description .= " - {$this->nbr_jours} jours";
        }
        
        if ($this->heure_prise) {
            $description .= " - {$this->heure_prise}";
        }
        
        return $description;
    }

    /**
     * Vérifier si le traitement est en cours
     */
    public function getEstEnCoursAttribute(): bool
    {
        if ($this->fait) {
            return false;
        }
        
        if (!$this->nbr_jours) {
            return true;
        }
        
        $dateFin = $this->date->copy()->addDays($this->nbr_jours);
        return now()->lte($dateFin);
    }

    /**
     * Vérifier si le traitement est terminé
     */
    public function getEstTermineAttribute(): bool
    {
        return $this->fait || $this->date_fin_passee;
    }

    /**
     * Obtenir la date de fin du traitement
     */
    public function getDateFinAttribute(): ?\Carbon\Carbon
    {
        if (!$this->nbr_jours) {
            return null;
        }
        
        return $this->date->copy()->addDays($this->nbr_jours);
    }

    /**
     * Vérifier si la date de fin est passée
     */
    public function getDateFinPasseeAttribute(): bool
    {
        $dateFin = $this->date_fin;
        return $dateFin && now()->gt($dateFin);
    }

    /**
     * Obtenir le nombre de jours restants
     */
    public function getJoursRestantsAttribute(): ?int
    {
        $dateFin = $this->date_fin;
        if (!$dateFin || $this->fait) {
            return null;
        }
        
        return max(0, now()->diffInDays($dateFin));
    }

    /**
     * Obtenir le statut calculé du traitement
     * Note: volontairement nommé 'statut_calcule' pour ne pas écraser la colonne 'statut'
     */
    public function getStatutCalculeAttribute(): string
    {
        if ($this->fait) {
            return 'Effectué';
        }
        
        if ($this->date_fin_passee) {
            return 'Terminé';
        }
        
        return 'En cours';
    }

    /**
     * Obtenir la couleur du statut pour l'affichage
     */
    public function getStatutCouleurAttribute(): string
    {
        if ($this->fait) {
            return 'green';
        }
        
        if ($this->date_fin_passee) {
            return 'gray';
        }
        
        return 'blue';
    }

    /**
     * Vérifier si le stock est suffisant
     */
    public function getStockSuffisantAttribute(): bool
    {
        $stock = $this->medicament_stock;
        return $stock !== null && $stock >= $this->qte;
    }

    /**
     * Obtenir l'alerte de stock
     */
    public function getAlerteStockAttribute(): ?string
    {
        if ($this->stock_suffisant) {
            return null;
        }
        
        $stock = $this->medicament_stock;
        if ($stock === null) {
            return 'Stock inconnu';
        }
        
        return "Stock insuffisant: {$stock} disponibles pour {$this->qte} nécessaires";
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'id_patient' => 'nullable|exists:patients,id',
            'medicament' => 'nullable|exists:medicaments,id',
            'date' => 'required|date',
            'nbr_jours' => 'nullable|integer|min:1|max:365',
            'qte' => 'nullable|integer|min:1',
            'heure_prise' => 'nullable|string|max:100',
            'fait' => 'boolean',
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
            'id_patient' => 'sometimes|nullable|exists:patients,id',
            'medicament' => 'sometimes|nullable|exists:medicaments,id',
            'date' => 'sometimes|date',
            'nbr_jours' => 'sometimes|integer|min:1|max:365',
            'qte' => 'sometimes|integer|min:1',
            'heure_prise' => 'sometimes|string|max:100',
            'fait' => 'sometimes|boolean',
            'actif' => 'sometimes|boolean'
        ];
    }
}

