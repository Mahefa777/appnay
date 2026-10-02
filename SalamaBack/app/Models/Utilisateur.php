<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

use App\Support\Roles;

/**
 * Modèle Utilisateur pour l'authentification JWT
 * 
 * @property int $id
 * @property string $nom
 * @property string $prenom
 * @property string $email
 * @property string $mot_de_passe_hash
 * @property string $role
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Utilisateur extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable, SoftDeletes;
    use \App\Traits\NormalizesNames;

    /** Normalisation automatique des noms (nom en MAJUSCULES, prénom en capitales). */
    protected $nameFields = ['nom' => 'upper', 'prenom' => 'title'];

    /**
     * Les rôles disponibles dans le système.
     * Source de vérité : App\Support\Roles
     */
    const ROLES = [
        Roles::ADMIN      => 'Gérant',
        Roles::MEDECIN    => 'Médecin',
        Roles::INFIRMIER  => 'Infirmier',
        Roles::SAGEFEMME  => 'Sage-femme',
        Roles::PHARMACIEN => 'Pharmacien',
    ];

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'mot_de_passe_hash',
        'role',
        'actif',
    ];

    /**
     * Les attributs qui doivent être cachés pour la sérialisation.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'mot_de_passe_hash',
        'remember_token',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'actif' => 'boolean',
        'email_verified_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le nom complet de l'utilisateur
     *
     * @return string
     */
    public function getNomCompletAttribute(): string
    {
        return "{$this->prenom} {$this->nom}";
    }

    /**
     * Obtenir le libellé du rôle
     *
     * @return string
     */
    public function getRoleLibelleAttribute(): string
    {
        return self::ROLES[$this->role] ?? 'Inconnu';
    }

    /**
     * Vérifier si l'utilisateur est un administrateur
     *
     * @return bool
     */
    public function isAdmin(): bool
    {
        return $this->hasRole(Roles::ADMIN);
    }

    /**
     * Vérifier si l'utilisateur est un médecin
     *
     * @return bool
     */
    public function isMedecin(): bool
    {
        return $this->hasRole(Roles::MEDECIN);
    }

    /** Vérifier si l'utilisateur est infirmier */
    public function isInfirmier(): bool
    {
        return $this->hasRole(Roles::INFIRMIER);
    }

    /** Vérifier si l'utilisateur est sage-femme */
    public function isSageFemme(): bool
    {
        return $this->hasRole(Roles::SAGEFEMME);
    }

    /** Vérifier si l'utilisateur est pharmacien */
    public function isPharmacien(): bool
    {
        return $this->hasRole(Roles::PHARMACIEN);
    }

    /** Vrai si l'utilisateur détient le rôle canonique donné. */
    public function hasRole(string $role): bool
    {
        return Roles::normalize($this->role) === $role;
    }

    /**
     * Vérifier si l'utilisateur peut accéder aux patients
     *
     * @return bool
     */
    public function canAccessPatients(): bool
    {
        return $this->hasAnyRole([Roles::MEDECIN, Roles::INFIRMIER, Roles::SAGEFEMME, Roles::PHARMACIEN]);
    }

    /**
     * Vérifier si l'utilisateur peut gérer les analyses
     *
     * @return bool
     */
    public function canManageAnalyses(): bool
    {
        return $this->hasAnyRole([Roles::MEDECIN, Roles::PHARMACIEN]);
    }

    /**
     * Vérifier si l'utilisateur peut gérer les traitements
     *
     * @return bool
     */
    public function canManageTraitements(): bool
    {
        return $this->hasAnyRole([Roles::MEDECIN, Roles::INFIRMIER, Roles::SAGEFEMME]);
    }

    /** Vrai si l'utilisateur est administrateur ou détient l'un des rôles donnés. */
    public function hasAnyRole(array $roles): bool
    {
        return $this->isAdmin() || in_array(Roles::normalize($this->role), $roles, true);
    }

    /**
     * Obtenir les consultations créées par cet utilisateur
     */
    public function consultationsCreated()
    {
        return $this->hasMany(Consultation::class, 'created_by');
    }

    /**
     * Obtenir les analyses créées par cet utilisateur
     */
    public function analysesCreated()
    {
        return $this->hasMany(Analyse::class, 'created_by');
    }

    /**
     * Obtenir les traitements créés par cet utilisateur
     */
    public function traitementsCreated()
    {
        return $this->hasMany(Traitement::class, 'created_by');
    }

    /**
     * Obtenir les rendez-vous de cet utilisateur
     */
    public function rdv()
    {
        return $this->hasMany(Rdv::class, 'id_utilisateur');
    }

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [
            'role' => $this->role,
            'nom_complet' => $this->nom_complet,
            'permissions' => $this->getPermissions()
        ];
    }

    /**
     * Obtenir les permissions de l'utilisateur selon son rôle
     *
     * @return array
     */
    private function getPermissions(): array
    {
        $permissions = [
            Roles::ADMIN      => ['*'], // Tous les droits
            Roles::MEDECIN    => [
                'patients.view', 'patients.create', 'patients.update',
                'consultations.*', 'analyses.view', 'analyses.create',
                'traitements.*', 'echo_cpn.*', 'rdv.*', 'medicaments.view'
            ],
            Roles::INFIRMIER  => [
                'patients.view', 'patients.create', 'consultations.view', 'consultations.create',
                'traitements.*', 'rdv.view', 'rdv.create'
            ],
            Roles::SAGEFEMME  => [
                'patients.view', 'patients.create', 'consultations.*',
                'traitements.*', 'echo_cpn.*', 'pf.*', 'registres.*',
                'rdv.view', 'rdv.create', 'analyses.view'
            ],
            Roles::PHARMACIEN => [
                'patients.view', 'medicaments.*', 'analyses.view',
                'pharmacies.*', 'consultations.view'
            ]
        ];

        return $permissions[Roles::normalize($this->role)] ?? [];
    }

    /**
     * Validation rules for the model
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:utilisateurs,email',
            'mot_de_passe' => 'required|string|min:8|confirmed',
            'role' => 'required|in:' . implode(',', array_keys(self::ROLES)),
            'actif' => 'boolean'
        ];
    }

    /**
     * Validation rules for update
     *
     * @param int $userId
     * @return array
     */
    public static function validationRulesUpdate(int $userId): array
    {
        return [
            'nom' => 'sometimes|string|max:255',
            'prenom' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:utilisateurs,email,' . $userId,
            'mot_de_passe' => 'sometimes|string|min:8|confirmed',
            'role' => 'sometimes|in:' . implode(',', array_keys(self::ROLES)),
            'actif' => 'sometimes|boolean'
        ];
    }
}
