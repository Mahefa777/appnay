<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class TraitementPatient extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'traitements_patients';

    protected $fillable = [
        'session_id', 'patient_id', 'personnel_id', 'etablissement_id',
        'nom', 'prenom', 'age', 'sexe', 'adresse', 'profession', 'telephone',
        'ta', 'temperature', 'spo2', 'fc', 'glycemie', 'statut',
    ];

    protected $casts = [
        'age' => 'string',
    ];

    public function careSession(): BelongsTo
    {
        return $this->belongsTo(CareSession::class, 'session_id');
    }

    public function traitements(): HasMany
    {
        return $this->hasMany(TraitementLigne::class, 'traitement_patient_id', 'id');
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    public function signesVitauxHistorique(): HasMany
    {
        return $this->hasMany(TraitementSigneVital::class, 'traitement_patient_id')->orderBy('measured_at', 'desc');
    }

    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'personnel_id');
    }
}

