<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TraitementPatient extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'traitements_patients';

    protected $fillable = [
        'nom', 'prenom', 'age', 'adresse', 'profession', 'telephone',
        'ta', 'temperature', 'spo2', 'fc',
    ];

    // Relation : un patient peut avoir plusieurs lignes de médicaments
    public function traitements(): HasMany
    {
        return $this->hasMany(TraitementLigne::class, 'traitement_patient_id')->orderBy('ordre');
    }

    public static function validationRules(): array
    {
        return [
            'nom'         => 'required|string|max:100',
            'prenom'      => 'required|string|max:100',
            'age'         => 'nullable|string|max:10',
            'adresse'     => 'nullable|string|max:255',
            'profession'  => 'nullable|string|max:100',
            'telephone'   => 'nullable|string|max:100',
            'ta'          => 'nullable|string|max:20',
            'temperature' => 'nullable|string|max:10',
            'spo2'        => 'nullable|string|max:10',
            'fc'          => 'nullable|string|max:10',
        ];
    }

    public static function validationRulesUpdate(): array
    {
        return array_map(fn($rule) => 'sometimes|' . $rule, self::validationRules());
    }
}
