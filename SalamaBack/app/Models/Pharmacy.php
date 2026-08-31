<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Modèle Pharmacy pour la gestion de la pharmacie
 * 
 * @property int $id
 * @property string $nom
 * @property string $description
 * @property int $pharmacien_id
 * @property string $telephone
 * @property string $email
 * @property string $adresse
 * @property string $heures_ouverture
 * @property bool $actif
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property \Carbon\Carbon|null $deleted_at
 */
class Pharmacy extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'description',
        'pharmacien_id',
        'telephone',
        'email',
        'adresse',
        'heures_ouverture',
        'actif',
        'etablissement_id',
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'actif' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Obtenir le pharmacien responsable de cette pharmacie
     */
    public function pharmacien(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'pharmacien_id');
    }

    /**
     * Obtenir les médicaments de cette pharmacie
     */
    public function medicines(): HasMany
    {
        return $this->hasMany(Medicine::class);
    }

    /**
     * Obtenir le nom complet du pharmacien
     */
    public function getPharmacienNomAttribute(): string
    {
        return $this->pharmacien ? $this->pharmacien->full_name : 'Non assigné';
    }

    /**
     * Obtenir le statut de la pharmacie
     */
    public function getStatutAttribute(): string
    {
        return $this->actif ? 'Actif' : 'Inactif';
    }

    /**
     * Obtenir la couleur du statut
     */
    public function getStatutCouleurAttribute(): string
    {
        return $this->actif ? 'green' : 'red';
    }

    /**
     * Vérifier si la pharmacie est ouverte maintenant
     */
    public function getEstOuvertAttribute(): bool
    {
        if (!$this->actif || !$this->heures_ouverture) {
            return false;
        }

        $now = \Carbon\Carbon::now();
        $heures = json_decode($this->heures_ouverture, true);
        
        if (!$heures || !isset($heures[$now->format('l')])) {
            return false;
        }

        $todayHours = $heures[$now->format('l')];
        if (!$todayHours['ouvert']) {
            return false;
        }

        $currentTime = $now->format('H:i');
        return $currentTime >= $todayHours['ouverture'] && $currentTime <= $todayHours['fermeture'];
    }

    /**
     * Obtenir le nombre total de médicaments en stock
     */
    public function getNbMedicamentsAttribute(): int
    {
        return $this->medicines()->where('is_active', true)->count();
    }

    /**
     * Obtenir la valeur totale du stock
     */
    public function getValeurStockAttribute(): float
    {
        return $this->medicines()
            ->where('is_active', true)
            ->sum(\Illuminate\Support\Facades\DB::raw('COALESCE(quantite, stock_quantity, 0) * COALESCE(prix, price, 0)'));
    }

    /**
     * Obtenir les médicaments en stock critique
     */
    public function getMedicamentsStockCritiqueAttribute(): int
    {
        return $this->medicines()
            ->where('is_active', true)
            ->whereRaw('stock_quantity <= min_stock_level')
            ->count();
    }

    /**
     * Obtenir les médicaments en rupture de stock
     */
    public function getMedicamentsRuptureAttribute(): int
    {
        return $this->medicines()
            ->where('is_active', true)
            ->where('stock_quantity', 0)
            ->count();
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
            'description' => 'nullable|string|max:1000',
            'pharmacien_id' => 'nullable',
            'telephone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'adresse' => 'nullable|string|max:500',
            'heures_ouverture' => 'nullable',
            'actif' => 'nullable|boolean',
            'etablissement_id' => 'nullable|exists:etablissements,id'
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
            'description' => 'sometimes|nullable|string|max:1000',
            'pharmacien_id' => 'sometimes|nullable',
            'telephone' => 'sometimes|nullable|string|max:20',
            'email' => 'sometimes|nullable|email|max:255',
            'adresse' => 'sometimes|nullable|string|max:500',
            'heures_ouverture' => 'sometimes|nullable',
            'actif' => 'sometimes|boolean'
        ];
    }

    /**
     * Obtenir les pharmaciens disponibles
     */
    public static function getPharmaciensDisponibles()
    {
        return Staff::getPharmaciensDisponibles();
    }

    /**
     * Scope pour les pharmacies actives
     */
    public function scopeActif($query)
    {
        return $query->where('actif', true);
    }

    /**
     * Scope pour rechercher par nom
     */
    public function scopeSearch($query, $term)
    {
        return $query->where('nom', 'LIKE', "%{$term}%")
            ->orWhere('description', 'LIKE', "%{$term}%")
            ->orWhere('adresse', 'LIKE', "%{$term}%");
    }
}

