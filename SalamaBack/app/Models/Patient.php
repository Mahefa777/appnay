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
    use HasFactory, SoftDeletes;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom', 'prenom', 'sexe', 'age', 'email', 'profession',
        'poids', 'taille', 'phone', 'date_of_birth', 'address',
        'emergency_contact', 'medical_history', 'allergies', 'blood_type', 'gender',
        'tension', 'temperature', 'spo2', 'fc', 'urgence',
        'etablissement_id', 'personnel_id',
    ];

    protected $appends = ['nom_complet'];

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

    /**
     * Obtenir la dernière consultation du patient
     */
    public function getLastConsultationAttribute()
    {
        return $this->consultations()->latest('date')->first();
    }

    /**
     * Obtenir le nombre de consultations du patient
     */
    public function getNbConsultationsAttribute(): int
    {
        return $this->consultations()->count();
    }

    /**
     * Obtenir le nombre d'analyses du patient
     */
    public function getNbAnalysesAttribute(): int
    {
        return $this->analyses()->count();
    }

    /**
     * Obtenir le nombre de traitements du patient
     */
    public function getNbTraitementsAttribute(): int
    {
        return $this->traitements()->count();
    }

    public static function validationRules(): array
    {
        return [
            'nom'              => 'required|string|max:255',
            'prenom'           => 'required|string|max:255',
            'sexe'             => 'required|in:M,F,Autre',
            'age'              => 'required|integer|min:0|max:150',
            'phone'            => 'required|string|max:255',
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
            'urgence'          => 'nullable|boolean',
        ];
    }

    public static function validationRulesUpdate(): array
    {
        return [
            'nom'              => 'sometimes|required|string|max:255',
            'prenom'           => 'sometimes|required|string|max:255',
            'sexe'             => 'sometimes|required|in:M,F,Autre',
            'age'              => 'sometimes|required|integer|min:0|max:150',
            'phone'            => 'sometimes|required|string|max:255',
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
        ];
    }
}

