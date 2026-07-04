<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Modèle Medicament pour la gestion des médicaments
 * 
 * @property int $id
 * @property string $nom
 * @property string $forme
 * @property string $dosage
 * @property int $stock
 * @property int $seuil_alerte
 * @property float $prix_unitaire
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Medicament extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'medicines';

    /**
     * Les formes possibles pour un médicament
     */
    const FORMES = [
        'comprimé' => 'Comprimé',
        'sirop' => 'Sirop',
        'injection' => 'Injection',
        'gélule' => 'Gélule',
        'crème' => 'Crème',
        'pommade' => 'Pommade',
        'autre' => 'Autre'
    ];

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'forme',
        'dosage',
        'stock',
        'seuil_alerte',
        'prix_unitaire',
        'actif',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'stock' => 'integer',
        'seuil_alerte' => 'integer',
        'prix_unitaire' => 'decimal:2',
        'actif' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir les traitements qui utilisent ce médicament
     */
    public function traitements(): HasMany
    {
        return $this->hasMany(Traitement::class, 'medicament');
    }

    /**
     * Obtenir le libellé de la forme
     */
    public function getFormeLibelleAttribute(): string
    {
        return self::FORMES[$this->forme] ?? 'Inconnue';
    }

    /**
     * Obtenir la description complète du médicament
     */
    public function getDescriptionAttribute(): string
    {
        return "{$this->nom} ({$this->dosage}) - {$this->forme_libelle}";
    }

    /**
     * Obtenir le prix formaté en Ariary
     */
    public function getPrixFormateAttribute(): string
    {
        return number_format($this->prix_unitaire, 0, '.', ' ') . ' Ar';
    }

    /**
     * Vérifier si le stock est critique
     */
    public function getStockCritiqueAttribute(): bool
    {
        return $this->stock <= $this->seuil_alerte;
    }

    /**
     * Vérifier si le stock est épuisé
     */
    public function getStockEpuiseAttribute(): bool
    {
        return $this->stock === 0;
    }

    /**
     * Obtenir le pourcentage de stock par rapport au seuil
     */
    public function getPourcentageStockAttribute(): float
    {
        if ($this->seuil_alerte === 0) {
            return 100;
        }
        
        return min(100, ($this->stock / $this->seuil_alerte) * 100);
    }

    /**
     * Obtenir la couleur du statut de stock
     */
    public function getStockCouleurAttribute(): string
    {
        if ($this->stock_epuise) {
            return 'red';
        }
        
        if ($this->stock_critique) {
            return 'orange';
        }
        
        return 'green';
    }

    /**
     * Obtenir le libellé du statut de stock
     */
    public function getStockStatutAttribute(): string
    {
        if ($this->stock_epuise) {
            return 'Épuisé';
        }
        
        if ($this->stock_critique) {
            return 'Stock critique';
        }
        
        return 'Disponible';
    }

    /**
     * Obtenir le nombre de traitements actifs utilisant ce médicament
     */
    public function getNbTraitementsActifsAttribute(): int
    {
        return $this->traitements()->where('fait', false)->where('actif', true)->count();
    }

    /**
     * Vérifier si le médicament est utilisé dans des traitements actifs
     */
    public function getEstUtiliseAttribute(): bool
    {
        return $this->nb_traitements_actifs > 0;
    }

    /**
     * Règles de validation pour le modèle
     *
     * @return array
     */
    public static function validationRules(): array
    {
        return [
            'nom' => 'required|string|max:255',
            'forme' => 'required|in:' . implode(',', array_keys(self::FORMES)),
            'dosage' => 'required|string|max:100',
            'stock' => 'required|integer|min:0',
            'seuil_alerte' => 'required|integer|min:0',
            'prix_unitaire' => 'required|numeric|min:0',
            'actif' => 'boolean'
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
            'nom' => 'sometimes|string|max:255',
            'forme' => 'sometimes|in:' . implode(',', array_keys(self::FORMES)),
            'dosage' => 'sometimes|string|max:100',
            'stock' => 'sometimes|integer|min:0',
            'seuil_alerte' => 'sometimes|integer|min:0',
            'prix_unitaire' => 'sometimes|numeric|min:0',
            'actif' => 'sometimes|boolean'
        ];
    }
}
