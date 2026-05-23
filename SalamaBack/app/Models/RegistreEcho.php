<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Modèle RegistreEcho pour la gestion des registres Echo
 * 
 * @property int $id
 * @property \Carbon\Carbon $date_registre
 * @property string $nom
 * @property string $prenom
 * @property string|null $age
 * @property string|null $telephone
 * @property string|null $adresse
 * @property string|null $profession
 * @property \Carbon\Carbon|null $rdv_echo
 * @property \Carbon\Carbon|null $ddr
 * @property \Carbon\Carbon|null $dpa_echo
 * @property string|null $gestite
 * @property string|null $parite
 * @property string|null $avortement
 * @property string|null $sa
 * @property string|null $presentation
 * @property string|null $biometrie
 * @property string|null $placenta
 * @property string|null $liquide_amniotique
 * @property string|null $compte_rendu
 * @property string|null $observations
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class RegistreEcho extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'registre_echo';

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'date_registre',
        'nom',
        'prenom',
        'age',
        'telephone',
        'adresse',
        'profession',
        'rdv_echo',
        'ddr',
        'dpa_echo',
        'gestite',
        'parite',
        'avortement',
        'sa',
        'presentation',
        'biometrie',
        'placenta',
        'liquide_amniotique',
        'compte_rendu',
        'observations',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_registre' => 'date',
        'rdv_echo' => 'date',
        'ddr' => 'date',
        'dpa_echo' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Règles de validation pour la création
     */
    public static function validationRules(): array
    {
        return [
            'date_registre' => 'required|date',
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'age' => 'nullable|string',
            'telephone' => 'nullable|string',
            'adresse' => 'nullable|string',
            'profession' => 'nullable|string',
            'rdv_echo' => 'nullable|date',
            'ddr' => 'nullable|date',
            'dpa_echo' => 'nullable|date',
            'gestite' => 'nullable|string',
            'parite' => 'nullable|string',
            'avortement' => 'nullable|string',
            'sa' => 'nullable|string',
            'presentation' => 'nullable|string',
            'biometrie' => 'nullable|string',
            'placenta' => 'nullable|string',
            'liquide_amniotique' => 'nullable|string',
            'compte_rendu' => 'nullable|string',
            'observations' => 'nullable|string|max:2000',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'date_registre' => 'sometimes|required|date',
            'nom' => 'sometimes|required|string|max:100',
            'prenom' => 'sometimes|required|string|max:100',
            'age' => 'sometimes|nullable|string',
            'telephone' => 'sometimes|nullable|string',
            'adresse' => 'sometimes|nullable|string',
            'profession' => 'sometimes|nullable|string',
            'rdv_echo' => 'sometimes|nullable|date',
            'ddr' => 'sometimes|nullable|date',
            'dpa_echo' => 'sometimes|nullable|date',
            'gestite' => 'sometimes|nullable|string',
            'parite' => 'sometimes|nullable|string',
            'avortement' => 'sometimes|nullable|string',
            'sa' => 'sometimes|nullable|string',
            'presentation' => 'sometimes|nullable|string',
            'biometrie' => 'sometimes|nullable|string',
            'placenta' => 'sometimes|nullable|string',
            'liquide_amniotique' => 'sometimes|nullable|string',
            'compte_rendu' => 'sometimes|nullable|string',
            'observations' => 'sometimes|nullable|string|max:2000',
        ];
    }

    /**
     * Accesseur pour le nom complet
     */
    public function getNomCompletAttribute(): string
    {
        return trim($this->nom . ' ' . $this->prenom);
    }

    /**
     * Accesseur pour formater la date du registre
     */
    public function getDateRegistreFormateeAttribute(): string
    {
        return $this->date_registre ? $this->date_registre->format('d/m/Y') : '';
    }

    /**
     * Accesseur pour formater la date du RDV Echo
     */
    public function getRdvEchoFormateAttribute(): string
    {
        return $this->rdv_echo ? $this->rdv_echo->format('d/m/Y') : '';
    }

    /**
     * Accesseur pour formater la date DDR
     */
    public function getDdrFormateeAttribute(): string
    {
        return $this->ddr ? $this->ddr->format('d/m/Y') : '';
    }

    /**
     * Accesseur pour formater la date DPA Echo
     */
    public function getDpaEchoFormateeAttribute(): string
    {
        return $this->dpa_echo ? $this->dpa_echo->format('d/m/Y') : '';
    }

    /**
     * Calculer les semaines d'aménorrhée actuelles basées sur la DDR
     */
    public function getSemainesActuellesAttribute(): ?int
    {
        if (!$this->ddr) {
            return null;
        }
        
        return $this->ddr->diffInWeeks(now());
    }

    /**
     * Calculer les jours d'aménorrhée actuels
     */
    public function getJoursActuelsAttribute(): ?int
    {
        if (!$this->ddr) {
            return null;
        }
        
        return $this->ddr->diffInDays(now()) % 7;
    }

    /**
     * Obtenir le terme formaté (ex: "32 SA + 4 jours")
     */
    public function getTermeActuelAttribute(): ?string
    {
        $semaines = $this->semaines_actuelles;
        $jours = $this->jours_actuels;
        
        if ($semaines === null || $jours === null) {
            return null;
        }
        
        return "{$semaines} SA + {$jours} jours";
    }
}
