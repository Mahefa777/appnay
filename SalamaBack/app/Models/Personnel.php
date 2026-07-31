<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class Personnel extends Authenticatable
{
    use \App\Traits\BelongsToEtablissement;

    protected $table = 'personnel';

    protected $fillable = [
        'etablissement_id', 'nom', 'prenom',
        'poste', 'password', 'is_active', 'api_token',
    ];

    protected $hidden = ['password', 'api_token'];

    protected $appends = ['nom_complet'];

    protected $casts = [
        'is_active' => 'boolean',
        'api_token_expires_at' => 'datetime',
    ];

    public function getNomCompletAttribute(): string
    {
        return $this->prenom . ' ' . $this->nom;
    }

    public function etablissement()
    {
        return $this->belongsTo(Etablissement::class);
    }

    public function rdvs()
    {
        return $this->hasMany(Rdv::class, 'id_utilisateur');
    }
}

