<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Modèle ParametresCentre pour la gestion des paramètres du centre médical
 * 
 * @property int $id
 * @property string $nom_centre
 * @property string $adresse
 * @property string $telephone
 * @property string|null $email
 * @property string|null $logo_url
 * @property string $devise
 * @property string|null $medecin_directeur
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 */
class ParametresCentre extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $table = 'parametres_centre';

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'etablissement_id',
        'nom_centre',
        'adresse',
        'telephone',
        'email',
        'logo_url',
        'devise',
        'medecin_directeur',
    ];


    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Obtenir l'adresse complète formatée
     */
    public function getAdresseCompleteAttribute(): string
    {
        return $this->adresse;
    }

    /**
     * Obtenir le téléphone formaté
     */
    public function getTelephoneFormateAttribute(): string
    {
        return $this->telephone;
    }

    /**
     * Obtenir l'email formaté
     */
    public function getEmailFormateAttribute(): ?string
    {
        return $this->email;
    }

    /**
     * Obtenir le nom complet du directeur
     */
    public function getDirecteurNomCompletAttribute(): ?string
    {
        return $this->medecin_directeur;
    }

    /**
     * Obtenir les informations de contact complètes
     */
    public function getInformationsContactAttribute(): array
    {
        return [
            'nom_centre' => $this->nom_centre,
            'adresse' => $this->adresse,
            'telephone' => $this->telephone,
            'email' => $this->email,
            'devise' => $this->devise,
            'directeur' => $this->medecin_directeur
        ];
    }

    /**
     * Obtenir les informations pour les en-têtes de documents
     */
    public function getInformationsEnteteAttribute(): array
    {
        return [
            'nom' => $this->nom_centre,
            'adresse' => $this->adresse,
            'telephone' => $this->telephone,
            'email' => $this->email,
            'directeur' => $this->medecin_directeur
        ];
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'nom_centre' => 'required|string|max:255',
            'adresse' => 'required|string|max:500',
            'telephone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'logo_url' => 'nullable|string|max:500',
            'devise' => 'required|string|max:10',
            'medecin_directeur' => 'nullable|string|max:255'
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
            'nom_centre' => 'sometimes|string|max:255',
            'adresse' => 'sometimes|string|max:500',
            'telephone' => 'sometimes|string|max:20',
            'email' => 'sometimes|email|max:255',
            'logo_url' => 'sometimes|string|max:500',
            'devise' => 'sometimes|string|max:10',
            'medecin_directeur' => 'sometimes|string|max:255'
        ];
    }
}
