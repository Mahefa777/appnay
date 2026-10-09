<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Modèle Consultation pour la gestion des consultations médicales
 * 
 * @property int $id
 * @property \Carbon\Carbon $date
 * @property \Carbon\Carbon $heure
 * @property int|null $id_patient
 * @property \Carbon\Carbon|null $ddr
 * @property \Carbon\Carbon|null $dpa
 * @property string $observations
 * @property string $equipe_garde
 * @property string $prescription
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Consultation extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        // Champs de date/heure (colonnes réelles)
        'date',
        'heure',
        'consultation_date', // anciens noms (compatibilité)
        'consultation_time',
        
        // Clés étrangères
        'patient_id',
        'session_id',
        'doctor_id',
        'etablissement_id',
        'personnel_id',
        
        // Dates patientes
        'ddr',
        'dpa',
        
        // Observations et équipe
        'hdm',
        'cat',
        'equipe_garde',
        
        // Champs patient (stockés directement dans consultations)
        'nom',
        'prenom',
        'age',
        'sexe',
        'adresse',
        'telephone',
        'profession',
        'groupe_sanguin',
        'poids',
        'taille',
        'tension',
        'temperature',
        'spo2',
        'fc',
        'antecedents_medicaux',
        'allergies',
        'contact_urgence',
        'email',
        
        // Champs consultation médicaux (colonnes réelles)
        'reason',
        'autre_motif',
        'type_consultation',
        'motif',
        'diagnostic', // colonne réelle
        'symptomes', // colonne réelle
        'traitement', // colonne réelle
        
        // Anciens noms (compatibilité via accesseurs/mutateurs)
        'diagnosis',
        'symptoms',
        'treatment',
        
        // Statuts et tarifs (colonnes réelles)
        'statut', // Type de consultation
        'statut_paiement', // État du paiement
        'montant',
        
        // Anciens noms (compatibilité)
        'consultation_fee',
        'payment_status',
        'notes',
        
        // Champs médicaux supplémentaires
        'glycemie',
        'tdr',
        'traitement_recu',
        'statut_patient',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'consultation_date' => 'date',
        'ddr' => 'date',
        'dpa' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'poids' => 'decimal:2',
        'taille' => 'decimal:2',
        'temperature' => 'decimal:2',
        'montant' => 'decimal:2',
        'consultation_fee' => 'decimal:2',
    ];

    /**
     * Mutator: map `reason` attribute to `motif` DB column.
     */
    public function setReasonAttribute($value)
    {
        $this->attributes['motif'] = $value;
    }

    /**
     * Accessor: return `motif` when reading `reason`.
     */
    public function getReasonAttribute()
    {
        return $this->attributes['motif'] ?? null;
    }

    /**
     * Mutator: map `payment_status` attribute to `statut_paiement` DB column.
     */
    public function setPaymentStatusAttribute($value)
    {
        $this->attributes['statut_paiement'] = $value;
    }

    /**
     * Accessor: return `statut_paiement` when reading `payment_status`.
     */
    public function getPaymentStatusAttribute()
    {
        return $this->attributes['statut_paiement'] ?? null;
    }

    /**
     * Mutator: map `diagnosis` attribute to `diagnostic` DB column.
     */
    public function setDiagnosisAttribute($value)
    {
        $this->attributes['diagnostic'] = $value;
    }

    /**
     * Accessor: return `diagnostic` when reading `diagnosis`.
     */
    public function getDiagnosisAttribute()
    {
        return $this->attributes['diagnostic'] ?? null;
    }

    /**
     * Mutator: map `symptoms` attribute to `symptomes` DB column.
     */
    public function setSymptomsAttribute($value)
    {
        $this->attributes['symptomes'] = $value;
    }

    /**
     * Accessor: return `symptomes` when reading `symptoms`.
     */
    public function getSymptomsAttribute()
    {
        return $this->attributes['symptomes'] ?? null;
    }

    /**
     * Mutator: map `treatment` attribute to `traitement` DB column.
     * Note: In this table, `treatment` refers to the treatment/prescription column, not the Traitement model.
     */
    public function setTreatmentAttribute($value)
    {
        $this->attributes['traitement'] = $value;
    }

    /**
     * Accessor: return `traitement` when reading `treatment`.
     */
    public function getTreatmentAttribute()
    {
        return $this->attributes['traitement'] ?? null;
    }

    /**
     * Mutator: map `consultation_date` attribute to `date` DB column.
     */
    public function setConsultationDateAttribute($value)
    {
        $this->attributes['date'] = $value;
    }

    /**
     * Accessor: return `date` when reading `consultation_date`.
     */
    public function getConsultationDateAttribute()
    {
        return $this->attributes['date'] ?? null;
    }

    /**
     * Mutator: map `consultation_time` attribute to `heure` DB column.
     */
    public function setConsultationTimeAttribute($value)
    {
        $this->attributes['heure'] = $value;
    }

    /**
     * Accessor: return `heure` when reading `consultation_time`.
     */
    public function getConsultationTimeAttribute()
    {
        return $this->attributes['heure'] ?? null;
    }

    /**
     * Mutator: map `consultation_fee` attribute to `montant` DB column.
     */
    public function setConsultationFeeAttribute($value)
    {
        $this->attributes['montant'] = $value;
    }

    /**
     * Accessor: return `montant` when reading `consultation_fee`.
     */
    public function getConsultationFeeAttribute()
    {
        return $this->attributes['montant'] ?? null;
    }

    /**
     * Mutator: map `notes` attribute to `hdm` DB column (observations).
     */
    public function setNotesAttribute($value)
    {
        $this->attributes['hdm'] = $value;
    }

    /**
     * Accessor: return `hdm` when reading `notes`.
     */
    public function getNotesAttribute()
    {
        return $this->attributes['hdm'] ?? null;
    }

    /**
     * Obtenir le patient de la consultation
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    /**
     * Obtenir la session de soins liée
     */
    public function careSession(): BelongsTo
    {
        return $this->belongsTo(CareSession::class, 'session_id');
    }

    /**
     * Obtenir les éléments facturables liés
     */
    public function billingItems()
    {
        return $this->morphMany(BillingItem::class, 'source');
    }

    /**
     * Obtenir le médecin qui a créé la consultation
     * (sans le scope global d'établissement : la table `doctors` n'a pas
     * de colonne `etablissement_id` et `doctor_id` est null en pratique)
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class, 'doctor_id')->withoutGlobalScopes();
    }

    /**
     * Obtenir le personnel qui a créé la consultation
     */
    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'personnel_id');
    }

    /**
     * Personnel ayant créé la consultation (colonne réelle : `personnel_id`)
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'personnel_id');
    }

    
    /**
     * Obtenir les analyses liées à cette consultation
     */
    public function analyses(): HasMany
    {
        return $this->hasMany(Analyse::class, 'id_consultation');
    }

    /**
     * Obtenir les traitements liés à cette consultation
     */
    public function traitements(): HasMany
    {
        return $this->hasMany(Traitement::class, 'id_consultation');
    }

    /**
     * Obtenir les informations du patient (nom, prénom, etc.)
     * Récupérées depuis la table patients via la relation
     */
    public function getPatientNomAttribute(): ?string
    {
        return $this->patient?->nom;
    }

    /**
     * Obtenir le prénom du patient
     */
    public function getPatientPrenomAttribute(): ?string
    {
        return $this->patient?->prenom;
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
     * Obtenir l'adresse du patient
     */
    public function getPatientAdresseAttribute(): ?string
    {
        return $this->patient?->adresse;
    }

    /**
     * Obtenir le téléphone du patient
     */
    public function getPatientTelephoneAttribute(): ?string
    {
        return $this->patient?->phone;
    }

    /**
     * Obtenir la profession du patient
     */
    public function getPatientProfessionAttribute(): ?string
    {
        return $this->patient?->profession;
    }

    /**
     * Obtenir les signes vitaux du patient
     */
    public function getPatientSigneVitauxAttribute(): ?string
    {
        return $this->patient?->signe_vitaux;
    }

    /**
     * Obtenir le nom complet du patient
     */
    public function getPatientNomCompletAttribute(): ?string
    {
        return $this->patient?->nom_complet;
    }

    /**
     * Vérifier si la consultation est aujourd'hui
     */
    public function getEstAujourdhuiAttribute(): bool
    {
        return $this->date->isToday();
    }

    /**
     * Obtenir la date formatée pour l'affichage
     */
    public function getDateFormateeAttribute(): string
    {
        return $this->date->format('d/m/Y');
    }

    /**
     * Obtenir l'heure formatée pour l'affichage
     */
    public function getHeureFormateeAttribute(): string
    {
        return $this->heure->format('H:i');
    }

    /**
     * Calculer les semaines d'aménorrhée si DDR est présente
     */
    public function getSemainesAmenhorreeAttribute(): ?int
    {
        if (!$this->ddr) {
            return null;
        }
        
        return $this->ddr->diffInWeeks(now());
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            // Champs consultation
            'consultation_date' => 'required|date',
            // Heures réelles uniquement : `\d{2}:\d{2}` laissait passer « 25:99 »,
            // que MySQL rejette ensuite → 500 au lieu d'un 422. Regex sans
            // aucune alternation : Laravel découpe les règles sur `|`.
            'consultation_time' => 'required|regex:/^(?!2[4-9])(?![3-9]\d)\d{2}:(?![6-9]\d)\d{2}(:(?![6-9]\d)\d{2})?$/',
            'patient_id' => 'nullable|exists:patients,id',
            'ddr' => 'nullable|date',
            'dpa' => 'nullable|date|after_or_equal:ddr',
            'notes' => 'nullable|string|max:2000',
            'equipe_garde' => 'nullable|string|max:255',
            'treatment' => 'nullable|string|max:2000',
            'reason' => 'required|string|max:255',
            'autre_motif' => 'nullable|string|max:500',
            'type_consultation' => 'nullable|string|max:100',
            'diagnosis' => 'nullable|string|max:2000',
            'symptoms' => 'nullable|string|max:2000',
            'hdm' => 'nullable|string|max:2000',
            'cat' => 'nullable|string|max:1000',
            'consultation_fee' => 'nullable|numeric|min:0|max:999999.99',
            'payment_status' => 'nullable|in:paye,pending,impaye,non_paye',
            // Montant et statut de paiement réellement persistés : sans ces
            // règles, un PUT les ignorait et les recettes du tableau de bord
            // (SUM(montant) WHERE statut_paiement = 'paye') restaient à zéro.
            // Plafond aligné sur la colonne DECIMAL(10,2) : au-delà, MySQL
            // rejette l'écriture (SQLSTATE 22003) qui remontait en 500.
            'montant' => 'nullable|numeric|min:0|max:99999999.99',
            'statut_paiement' => 'nullable|in:paye,pending,impaye,non_paye,recu',
            'statut' => 'nullable|in:consultation_generale,hospitalise,traitement_continue,echographie,analyses,planification_familiale,consultation_prenatale',
            
            // Champs patient (maintenant requis pour les consultations)
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'age' => 'required|integer|min:0|max:150',
            'sexe' => 'required|in:M,F,Autre',
            'adresse' => 'nullable|string|max:500',
            'telephone' => 'nullable|string|max:20',
            'profession' => 'nullable|string|max:255',
            'groupe_sanguin' => 'nullable|string|max:10',
            'poids' => 'nullable|numeric|min:0|max:500',
            'taille' => 'nullable|numeric|min:0|max:300',
            'tension' => 'nullable|string|max:50',
            'temperature' => 'nullable|numeric|min:0|max:45',
            'spo2' => 'nullable|integer|min:0|max:100',
            'fc' => 'nullable|integer|min:0|max:300',
            'antecedents_medicaux' => 'nullable|string|max:1000',
            'allergies' => 'nullable|string|max:500',
            'contact_urgence' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            
            // Champs médicaux supplémentaires
            'glycemie' => 'nullable|string|max:255',
            'tdr' => 'nullable|in:positif,negatif',
            'traitement_recu' => 'nullable|string|max:1000',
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
            // Champs consultation
            'consultation_date' => 'sometimes|date',
            'consultation_time' => 'sometimes|nullable|regex:/^(?!2[4-9])(?![3-9]\d)\d{2}:(?![6-9]\d)\d{2}(:(?![6-9]\d)\d{2})?$/',
            'patient_id' => 'sometimes|nullable|exists:patients,id',
            'ddr' => 'sometimes|nullable|date',
            'dpa' => 'sometimes|nullable|date|after_or_equal:ddr',
            'notes' => 'sometimes|nullable|string|max:2000',
            'equipe_garde' => 'sometimes|nullable|string|max:255',
            'treatment' => 'sometimes|nullable|string|max:2000',
            'reason' => 'sometimes|required|string|max:255',
            'autre_motif' => 'sometimes|nullable|string|max:500',
            'type_consultation' => 'sometimes|nullable|string|max:100',
            'diagnosis' => 'sometimes|nullable|string|max:2000',
            'symptoms' => 'sometimes|nullable|string|max:2000',
            'treatment' => 'sometimes|nullable|string|max:2000',
            'hdm' => 'sometimes|nullable|string|max:2000',
            'cat' => 'sometimes|nullable|string|max:1000',
            'consultation_fee' => 'sometimes|nullable|numeric|min:0|max:999999.99',
            'payment_status' => 'sometimes|nullable|in:paye,pending,impaye',
            'montant' => 'sometimes|nullable|numeric|min:0|max:99999999.99',
            'statut_paiement' => 'sometimes|nullable|in:paye,pending,impaye,non_paye,recu',
            
            // Champs patient
            'nom' => 'sometimes|required|string|max:255',
            'prenom' => 'sometimes|required|string|max:255',
            'age' => 'sometimes|required|integer|min:0|max:150',
            'sexe' => 'sometimes|required|in:M,F,Autre',
            'adresse' => 'sometimes|nullable|string|max:500',
            'telephone' => 'sometimes|nullable|string|max:20',
            'profession' => 'sometimes|nullable|string|max:255',
            'groupe_sanguin' => 'sometimes|nullable|string|max:10',
            'poids' => 'sometimes|nullable|numeric|min:0|max:500',
            'taille' => 'sometimes|nullable|numeric|min:0|max:300',
            'tension' => 'sometimes|nullable|string|max:50',
            'temperature' => 'sometimes|nullable|numeric|min:0|max:45',
            'spo2' => 'sometimes|nullable|integer|min:0|max:100',
            'fc' => 'sometimes|nullable|integer|min:0|max:300',
            'antecedents_medicaux' => 'sometimes|nullable|string|max:1000',
            'allergies' => 'sometimes|nullable|string|max:500',
            'contact_urgence' => 'sometimes|nullable|string|max:255',
            'email' => 'sometimes|nullable|email|max:255',
            
            // Champs médicaux supplémentaires
            'glycemie' => 'sometimes|nullable|string|max:255',
            'tdr' => 'sometimes|nullable|in:positif,negatif',
            'traitement_recu' => 'sometimes|nullable|string|max:1000',
        ];
    }
}

