<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class MedicalDocument extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $fillable = [
        'patient_id', 'consultation_id', 'doctor_id', 'title', 'document_type', 
        'file_path', 'notes', 'uploaded_at'
    ];

    protected $casts = [
        'uploaded_at' => 'datetime',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function consultation()
    {
        return $this->belongsTo(Consultation::class);
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}
