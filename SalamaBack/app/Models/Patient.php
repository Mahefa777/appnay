<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Modèle Patient pour la gestion des patients médicaux
 * 
 * @property int $id
 * @property string $motif
 * @property string|null $nom
 * @property string|null $prenom
 * @property string|null $profession
 * @property string|null $adresse
 * @property string|null $sexe
 * @property int|null $age
 * @property string|null $phone
 * @property string|null $signe_vitaux
 * @property int|null $created_by
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Patient extends Model
{
    use \App\Traits\BelongsToEtablissement;
    use \App\Traits\NormalizesNames;

    use HasFactory, SoftDeletes;

    /** Normalisation automatique des noms (nom en MAJUSCULES, prénom en capitales). */
    protected $nameFields = ['nom' => 'upper', 'prenom' => 'title'];

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'numero_dossier', 'nom', 'prenom', 'sexe', 'age', 'email', 'profession',
        'poids', 'taille', 'phone', 'date_of_birth', 'address',
        'emergency_contact', 'medical_history', 'allergies', 'blood_type', 'gender',
        'tension', 'temperature', 'spo2', 'fc', 'glycemie', 'urgence',
        'etablissement_id', 'personnel_id',
    ];

    protected $appends = ['nom_complet']; // Keep only nom_complet (simple string concat, no DB query)

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_of_birth' => 'date',
        'created_at'    => 'datetime',
        'updated_at'    => 'datetime',
    ];

    public function getNomCompletAttribute(): string
    {
        return trim("{$this->prenom} {$this->nom}");
    }

    /**
     * Obtenir les consultations du patient
     */
    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class, 'patient_id');
    }

    /**
     * Obtenir les analyses du patient
     */
    public function analyses(): HasMany
    {
        return $this->hasMany(Analyse::class, 'id_patient');
    }

    /**
     * Obtenir les traitements du patient
     */
    public function traitements(): HasMany
    {
        return $this->hasMany(Traitement::class, 'id_patient');
    }

    /**
     * Obtenir les examens echo CPN du patient
     */
    public function echoCpn(): HasMany
    {
        return $this->hasMany(EchoCpn::class, 'id_patient');
    }

    /**
     * Obtenir les enregistrements au registre du patient
     */
    public function registre(): HasMany
    {
        return $this->hasMany(Registre::class, 'id_patient');
    }

    /**
     * Obtenir les résultats d'analyses du patient
     */
    public function resultatAnalyses(): HasMany
    {
        return $this->hasMany(ResultatAnalyse::class, 'id_patient');
    }

    /**
     * Obtenir les rendez-vous du patient
     */
    public function rdv(): HasMany
    {
        return $this->hasMany(Rdv::class, 'id_patient');
    }

    /**
     * Obtenir l'utilisateur qui a créé le patient
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'personnel_id');
    }

    public function careSessions(): HasMany
    {
        return $this->hasMany(CareSession::class, 'patient_id');
    }

    public function billingItems(): HasMany
    {
        return $this->hasMany(BillingItem::class, 'patient_id');
    }

    public function getActiveCareSession(): ?CareSession
    {
        return $this->careSessions()->where('status', 'open')->latest()->first();
    }

    /**
     * Dernière consultation (relation, pas d'accessor — évite N+1)
     */
    public function lastConsultation(): HasMany
    {
        return $this->hasMany(Consultation::class, 'patient_id')->latest('date')->limit(1);
    }

    /**
     * Dernier traitement patient (pour le statut hospitalisé)
     */
    public function latestTraitementPatient(): HasMany
    {
        return $this->hasMany(TraitementPatient::class, 'patient_id')->latest()->limit(1);
    }

    /**
     * Tous les traitements patients (pour l'historique)
     */
    public function traitementPatients(): HasMany
    {
        return $this->hasMany(TraitementPatient::class, 'patient_id');
    }

    public static function validationRules(): array
    {
        return [
            'numero_dossier'   => 'nullable|string|max:255',
            'nom'              => 'required|string|max:255',
            'prenom'           => 'required|string|max:255',
            'sexe'             => 'required|in:M,F,Autre',
            'age'              => 'required|integer|min:0|max:150',
            'phone'            => ['required', 'string', 'max:30', 'regex:/^[0-9 +().\-]{6,30}$/'],
            'email'            => 'nullable|email|max:255',
            'profession'       => 'nullable|string|max:255',
            'address'          => 'nullable|string',
            'date_of_birth'    => 'nullable|date',
            'emergency_contact'=> 'nullable|string|max:255',
            'medical_history'  => 'nullable|string',
            'allergies'        => 'nullable|string',
            'blood_type'       => 'nullable|string|max:10',
            'gender'           => 'nullable|in:M,F,male,female,other',
            'poids'            => 'nullable|numeric|min:0|max:500',
            'taille'           => 'nullable|numeric|min:0|max:300',
            'tension'          => 'nullable|string|max:50',
            'temperature'      => 'nullable|numeric|min:0|max:45',
            'spo2'             => 'nullable|numeric|min:0|max:100',
            'fc'               => 'nullable|integer|min:0|max:300',
            'glycemie'         => 'nullable|string|max:50',
            'urgence'          => 'nullable|boolean',
            'personnel_id'     => 'nullable|integer|exists:personnel,id',
        ];
    }

    public static function validationRulesUpdate(): array
    {
        return [
            'numero_dossier'   => 'nullable|string|max:255',
            'nom'              => 'sometimes|required|string|max:255',
            'prenom'           => 'sometimes|required|string|max:255',
            'sexe'             => 'sometimes|required|in:M,F,Autre',
            'age'              => 'sometimes|required|integer|min:0|max:150',
            'phone'            => ['sometimes', 'required', 'string', 'max:30', 'regex:/^[0-9 +().\-]{6,30}$/'],
            'email'            => 'nullable|email|max:255',
            'profession'       => 'nullable|string|max:255',
            'address'          => 'nullable|string',
            'date_of_birth'    => 'nullable|date',
            'emergency_contact'=> 'nullable|string|max:255',
            'medical_history'  => 'nullable|string',
            'allergies'        => 'nullable|string',
            'blood_type'       => 'nullable|string|max:10',
            'gender'           => 'nullable|in:M,F,male,female,other',
            'poids'            => 'nullable|numeric|min:0|max:500',
            'taille'           => 'nullable|numeric|min:0|max:300',
            'tension'          => 'nullable|string|max:50',
            'temperature'      => 'nullable|numeric|min:0|max:45',
            'spo2'             => 'nullable|numeric|min:0|max:100',
            'fc'               => 'nullable|integer|min:0|max:300',
            'glycemie'         => 'nullable|string|max:50',
            'personnel_id'     => 'nullable|integer|exists:personnel,id',
        ];
    }
}


