<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use SoftDeletes;
    use \App\Traits\NormalizesNames;
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /** Le champ `name` contient le nom complet : chaque mot est mis en capitale. */
    protected $nameFields = ['name' => 'title'];

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_active',
        'reset_token',
        'reset_token_expires_at'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'reset_token'
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var array
     */
    protected $appends = ['nom_complet', 'role_libelle', 'nom', 'prenom'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'reset_token_expires_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Obtenir le nom complet de l'utilisateur
     */
    public function getNomCompletAttribute(): string
    {
        return $this->name ?? 'Utilisateur Inconnu';
    }

    /**
     * Obtenir le libellé du rôle
     */
    public function getRoleLibelleAttribute(): string
    {
        return ucfirst($this->role ?? 'Utilisateur');
    }

    /**
     * Alias pour compatibilité avec le module RDV
     */
    public function getNomAttribute(): string
    {
        return $this->name ?? '';
    }

    /**
     * Alias pour compatibilité avec le module RDV
     */
    public function getPrenomAttribute(): string
    {
        return '';
    }
}
