<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\BelongsToEtablissement;

class WaitingQueue extends Model
{
    use SoftDeletes;
    use HasFactory;
    use BelongsToEtablissement;

    protected $fillable = [
        'etablissement_id',
        'patient_id',
        'visitor_name',
        'department_id',
        'ticket_number',
        'priority',
        'status',
        'notes',
        'date_queue'
    ];

    protected $casts = [
        'date_queue' => 'date'
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function etablissement()
    {
        return $this->belongsTo(Etablissement::class);
    }
}
