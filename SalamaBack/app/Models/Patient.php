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
        // Champs standards du modèle
        'name',
        'email',
        'phone',
        'date_of_birth',
        'address',
        'emergency_contact',
        'medical_history',
        'allergies',
        'blood_type',
        'gender',
        // Champs du frontend pour compatibilité directe
        'nom',
        'prenom',
        'age',
        'sexe',
        'adresse',
        'profession',
        'groupe_sanguin',
        'telephone',
        'poids',
        'taille',
        'tension',
        'temperature',
        'spo2',
        'fc',
        'ddr',
        'dpa',
        'antecedents_medicaux',
        'contact_urgence',
        'created_by'
    ];

    protected $appends = ['nom', 'prenom', 'age', 'sexe', 'adresse', 'motif', 'nom_complet'];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_of_birth' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function getNomAttribute() { return explode(' ', $this->name)[1] ?? $this->name; }
    public function getPrenomAttribute() { return explode(' ', $this->name)[0] ?? ''; }
    public function getAgeAttribute() { return $this->date_of_birth ? \Carbon\Carbon::parse($this->date_of_birth)->age : 0; }
    public function getSexeAttribute() { return $this->gender === 'male' ? 'M' : ($this->gender === 'female' ? 'F' : $this->gender); }
    public function getAdresseAttribute() { return $this->address; }
    public function getMotifAttribute() { return $this->medical_history; }

    /**
     * Obtenir le nom complet du patient
     *
     * @return string
     */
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
        return $this->hasMany(Analyse::class, 'patient_id');
    }

    /**
     * Obtenir les traitements du patient
     */
    public function traitements(): HasMany
    {
        return $this->hasMany(Traitement::class, 'patient_id');
    }

    /**
     * Obtenir les examens echo CPN du patient
     */
    public function echoCpn(): HasMany
    {
        return $this->hasMany(EchoCpn::class, 'patient_id');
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

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            // Champs standards du modèle
            'name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date',
            'address' => 'nullable|string|max:500',
            'gender' => 'nullable|in:male,female,other',
            'emergency_contact' => 'nullable|string|max:255',
            'medical_history' => 'nullable|string|max:1000',
            'allergies' => 'nullable|string|max:500',
            'blood_type' => 'nullable|string|max:10',
            
            // Champs du frontend pour compatibilité directe
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'age' => 'nullable|integer|min:0|max:150',
            'sexe' => 'required|in:M,F,Autre',
            'adresse' => 'nullable|string|max:500',
            'profession' => 'nullable|string|max:255',
            'groupe_sanguin' => 'nullable|string|max:10',
            'telephone' => 'required|string|max:20',
            'poids' => 'nullable|numeric|min:0|max:500',
            'taille' => 'nullable|numeric|min:0|max:300',
            'tension' => 'nullable|string|max:50',
            'temperature' => 'nullable|numeric|min:0|max:45',
            'spo2' => 'nullable|integer|min:0|max:100',
            'fc' => 'nullable|integer|min:0|max:300',
            'ddr' => 'nullable|date',
            'dpa' => 'nullable|date|after_or_equal:ddr',
            'antecedents_medicaux' => 'nullable|string|max:1000',
            'contact_urgence' => 'nullable|string|max:255',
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
            'name' => 'sometimes|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date',
            'address' => 'nullable|string|max:500',
            'gender' => 'nullable|in:male,female,other',
        ];
    }
}

