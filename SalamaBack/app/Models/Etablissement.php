<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Etablissement extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'etablissements';

    protected $fillable = [
        'nom', 'email', 'password', 'telephone',
        'adresse', 'ville', 'logo', 'is_active',
        'premier_acces', 'token_permanent', 'code_etablissement',
    ];

    protected $hidden = ['password', 'token_permanent'];

    protected $casts = [
        'is_active'     => 'boolean',
        'premier_acces' => 'boolean',
    ];
}
