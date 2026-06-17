<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Patient;

class TraitementLigne extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'traitements';

    protected $fillable = [
        'traitement_patient_id',
        'medicament',
        'type',
        'date_1',
        'dose_1',
        'date_2',
        'dose_2',
        'date_3',
        'dose_3',
        'date_4',
        'dose_4',
        'date_5',
        'dose_5',
        'notes',
        'heure_prise',
        'nbr_jours',
        'ordre',
        'created_by',
        'etablissement_id',
        'personnel_id',
    ];

    protected $casts = [
        'date' => 'date',
        'nbr_jours' => 'integer',
        'fait' => 'boolean',
        'actif' => 'boolean',
    ];

    public function patient(): BelongsTo
    {
        // Most installations currently use `id_patient` on the `traitements` table.
        return $this->belongsTo(Patient::class, 'id_patient');
    }
}
