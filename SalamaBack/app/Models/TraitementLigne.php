<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TraitementLigne extends Model
{
    use HasFactory;

    protected $table = 'traitements';

    protected $fillable = [
        'traitement_patient_id',
        'medicament', 'type',
        'date_1', 'dose_1',
        'date_2', 'dose_2',
        'date_3', 'dose_3',
        'date_4', 'dose_4',
        'date_5', 'dose_5',
        'notes', 'ordre',
    ];

    protected $casts = [
        'date_1' => 'date', 'date_2' => 'date',
        'date_3' => 'date', 'date_4' => 'date',
        'date_5' => 'date',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(TraitementPatient::class, 'traitement_patient_id');
    }
}
