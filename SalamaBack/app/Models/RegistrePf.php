<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class RegistrePf extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $table = 'registre_pf';

    protected $fillable = [
        'etablissement_id',
        'patient_id',
        'date_registre',
        'nom_et_prenom',
        'age',
        'add_tel_prof',
        'agent_sante',
        'produit_ddr',
        'ddr_pourcent',
        'rdv',
    ];

    protected $casts = [
        'patient_id' => 'integer',
        'date_registre' => 'date',
        'rdv' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Relation vers le patient sélectionné dans le formulaire.
     * Nullable : les anciennes entrées saisies en texte libre n'ont pas de patient_id.
     */
    public function patient(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(\App\Models\Patient::class, 'patient_id');
    }

    /**
     * Règles de validation pour la création
     */
    public static function validationRules(): array
    {
        return [
            'etablissement_id' => 'nullable|integer|exists:etablissements,id',
            'patient_id'       => 'nullable|integer|exists:patients,id',
            // Pas de contrainte before_or_equal:today (décalage UTC possible)
            'date_registre'    => 'nullable|date',
            'nom_et_prenom'    => 'required|string|max:150',
            // La colonne `age` est un INT : on valide un entier, pas "31 ans"
            'age'              => 'nullable|integer|min:0|max:150',
            'add_tel_prof'     => 'nullable|string|max:255',
            'agent_sante'      => 'nullable|string|max:150',
            'produit_ddr'      => 'nullable|string|max:100',
            'ddr_pourcent'     => 'nullable|string|max:100',
            // Pas de contrainte after_or_equal:date_registre (RDV peut être quelconque)
            'rdv'              => 'nullable|date',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'etablissement_id' => 'nullable|integer|exists:etablissements,id',
            'patient_id'       => 'nullable|integer|exists:patients,id',
            'date_registre'    => 'required|date',
            'nom_et_prenom'    => 'required|string|max:150',
            // La colonne `age` est un INT : on valide un entier, pas "31 ans"
            'age'              => 'nullable|integer|min:0|max:150',
            'add_tel_prof'     => 'nullable|string|max:255',
            'agent_sante'      => 'nullable|string|max:150',
            'produit_ddr'      => 'nullable|string|max:100',
            'ddr_pourcent'     => 'nullable|string|max:100',
            'rdv'              => 'nullable|date',
        ];
    }

    /**
     * Accesseur pour formater la date du registre
     */
    public function getDateRegistreFormateeAttribute(): string
    {
        return $this->date_registre ? $this->date_registre->format('d M Y') : '';
    }

    /**
     * Accesseur pour formater la date du RDV
     */
    public function getRdvFormateAttribute(): string
    {
        return $this->rdv ? $this->rdv->format('d M Y') : '';
    }

    /**
     * Vérifier si le RDV est à venir ou en retard
     */
    public function getRdvStatusAttribute(): string
    {
        if (!$this->rdv) {
            return 'non_planifie';
        }

        $today = Carbon::today();
        $rdvDate = Carbon::parse($this->rdv);

        if ($rdvDate->isBefore($today)) {
            return 'en_retard';
        } elseif ($rdvDate->isToday()) {
            return 'aujourdhui';
        } elseif ($rdvDate->diffInDays($today) <= 3) {
            return 'bientot';
        } else {
            return 'a_venir';
        }
    }

    /**
     * Obtenir les entrées avec RDV à venir (pour alertes)
     */
    public static function getRdvsAvenir($jours = 7)
    {
        return self::whereNotNull('rdv')
            ->where('rdv', '<=', Carbon::now()->addDays($jours))
            ->where('rdv', '>=', Carbon::today())
            ->orderBy('rdv')
            ->get();
    }

    /**
     * Obtenir les entrées avec RDV en retard
     */
    public static function getRdvsEnRetard()
    {
        return self::whereNotNull('rdv')
            ->where('rdv', '<', Carbon::today())
            ->orderBy('rdv', 'desc')
            ->get();
    }

    /**
     * Accesseur pour le statut formaté du RDV
     */
    public function getRdvStatusLabelAttribute(): string
    {
        return match($this->rdv_status) {
            'en_retard' => 'En retard',
            'aujourdhui' => "Aujourd'hui",
            'bientot' => 'Bientôt',
            'a_venir' => 'À venir',
            'non_planifie' => 'Non planifié',
            default => 'Inconnu'
        };
    }
}

