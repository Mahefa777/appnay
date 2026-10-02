<?php
namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;

use Illuminate\Foundation\Auth\User as Authenticatable;

use App\Support\Roles;

class Personnel extends Authenticatable
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;
    use \App\Traits\NormalizesNames;

    /** Normalisation automatique des noms (nom en MAJUSCULES, prénom en capitales). */
    protected $nameFields = ['nom' => 'upper', 'prenom' => 'title'];

    protected $table = 'personnel';

    protected $fillable = [
        'etablissement_id', 'nom', 'prenom', 'email',
        'poste', 'password', 'is_active', 'api_token',
    ];

    protected $hidden = ['password', 'api_token'];

    protected $appends = ['nom_complet', 'poste_libelle'];

    protected $casts = [
        'is_active' => 'boolean',
        'api_token_expires_at' => 'datetime',
    ];

    public function getNomCompletAttribute(): string
    {
        return $this->prenom . ' ' . $this->nom;
    }

    /** Libellé lisible du poste (ex: admin -> "Gérant"). */
    public function getPosteLibelleAttribute(): string
    {
        return Roles::libelle($this->poste);
    }

    public function etablissement()
    {
        return $this->belongsTo(Etablissement::class);
    }

    public function rdvs()
    {
        return $this->hasMany(Rdv::class, 'id_utilisateur');
    }

    // ── Rôles ───────────────────────────────────────────────────────────

    /** Vrai si le poste correspond au rôle canonique donné. */
    public function hasRole(string $role): bool
    {
        return Roles::normalize($this->poste) === $role;
    }

    public function isAdmin(): bool
    {
        return $this->hasRole(Roles::ADMIN);
    }

    public function isMedecin(): bool
    {
        return $this->hasRole(Roles::MEDECIN);
    }

    public function isInfirmier(): bool
    {
        return $this->hasRole(Roles::INFIRMIER);
    }

    public function isSageFemme(): bool
    {
        return $this->hasRole(Roles::SAGEFEMME);
    }

    public function isPharmacien(): bool
    {
        return $this->hasRole(Roles::PHARMACIEN);
    }

    /** Vrai si le personnel est administrateur ou détient l'un des rôles donnés. */
    public function hasAnyRole(array $roles): bool
    {
        return $this->isAdmin() || in_array(Roles::normalize($this->poste), $roles, true);
    }
}