<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Modèle RegistreCpn pour la gestion des registres CPN
 * 
 * @property int $id
 * @property \Carbon\Carbon $date_registre
 * @property string $nom
 * @property string $prenom
 * @property string|null $age
 * @property string|null $telephone
 * @property string|null $adresse
 * @property string|null $profession
 * @property \Carbon\Carbon|null $rdv_cpn
 * @property \Carbon\Carbon|null $ddr
 * @property \Carbon\Carbon|null $dpa
 * @property string|null $gestite
 * @property string|null $parite
 * @property string|null $avortement
 * @property string|null $sa
 * @property string|null $observations
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class RegistreCpn extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * La table associée au modèle.
     *
     * @var string
     */
    protected $table = 'registre_cpn';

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
        'rdv_cpn',
        'ddr',
        'dpa',
        'gestite',
        'parite',
        'avortement',
        'sa',
        'observations',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_registre' => 'date',
        'rdv_cpn' => 'date',
        'ddr' => 'date',
        'dpa' => 'date',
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
            'rdv_cpn' => 'nullable|date',
            'ddr' => 'nullable|date',
            'dpa' => 'nullable|date',
            'gestite' => 'nullable|string',
            'parite' => 'nullable|string',
            'avortement' => 'nullable|string',
            'sa' => 'nullable|string',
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
            'rdv_cpn' => 'sometimes|nullable|date',
            'ddr' => 'sometimes|nullable|date',
            'dpa' => 'sometimes|nullable|date',
            'gestite' => 'sometimes|nullable|string',
            'parite' => 'sometimes|nullable|string',
            'avortement' => 'sometimes|nullable|string',
            'sa' => 'sometimes|nullable|string',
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
     * Accesseur pour formater la date du RDV CPN
     */
    public function getRdvCpnFormateAttribute(): string
    {
        return $this->rdv_cpn ? $this->rdv_cpn->format('d/m/Y') : '';
    }

    /**
     * Accesseur pour formater la date DDR
     */
    public function getDdrFormateeAttribute(): string
    {
        return $this->ddr ? $this->ddr->format('d/m/Y') : '';
    }

    /**
     * Accesseur pour formater la date DPA
     */
    public function getDpaFormateeAttribute(): string
    {
        return $this->dpa ? $this->dpa->format('d/m/Y') : '';
    }
}
