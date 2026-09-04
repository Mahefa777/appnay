<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class EtablissementInvitationCode extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $table = 'etablissement_invitation_codes';

    protected $fillable = [
        'etablissement_id',
        'created_by',
        'code',
        'label',
        'expires_at',
        'max_usages',
        'usages_count',
        'last_used_at',
        'is_active',
    ];

    protected $casts = [
        'expires_at'   => 'datetime',
        'last_used_at' => 'datetime',
        'is_active'    => 'boolean',
        'max_usages'   => 'integer',
        'usages_count' => 'integer',
    ];

    /**
     * Relation avec l'établissement
     */
    public function etablissement()
    {
        return $this->belongsTo(Etablissement::class, 'etablissement_id');
    }

    /**
     * Relation avec le personnel créateur
     */
    public function creator()
    {
        return $this->belongsTo(Personnel::class, 'created_by');
    }

    /**
     * Vérifie si le code a expiré
     */
    public function isExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->isPast();
    }

    /**
     * Vérifie si le quota maximal d'utilisations est atteint
     */
    public function hasReachedMaxUsages(): bool
    {
        return $this->max_usages !== null && $this->usages_count >= $this->max_usages;
    }

    /**
     * Vérifie si le code est actuellement valide pour une connexion
     */
    public function isValid(): bool
    {
        if (!$this->is_active) {
            return false;
        }

        if ($this->isExpired()) {
            return false;
        }

        if ($this->hasReachedMaxUsages()) {
            return false;
        }

        return true;
    }

    /**
     * Génère un code unique au format SAL-XXXX-XXXX
     */
    public static function generateUniqueCode(string $prefix = 'SAL'): string
    {
        do {
            $part1 = strtoupper(Str::random(4));
            $part2 = strtoupper(Str::random(4));
            $code = "{$prefix}-{$part1}-{$part2}";
        } while (static::where('code', $code)->exists());

        return $code;
    }
}
