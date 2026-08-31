<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AnalyseRegistreExamen extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'analyses_registre_examens';

    protected $fillable = [
        'analyse_registre_id',
        'nom_examen',
        'resultat',
    ];

    protected $casts = [
        'analyse_registre_id' => 'integer',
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
            'analyse_registre_id' => 'required|integer|exists:analyses_registre,id',
            'nom_examen' => 'required|string|max:200',
            'resultat' => 'nullable|string',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'analyse_registre_id' => 'required|integer|exists:analyses_registre,id',
            'nom_examen' => 'required|string|max:200',
            'resultat' => 'nullable|string',
        ];
    }

    /**
     * Relation avec l'analyse registre parent
     */
    public function analyseRegistre()
    {
        return $this->belongsTo(AnalyseRegistre::class, 'analyse_registre_id');
    }
}

