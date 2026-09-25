<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class RegistreCpnEcho extends Model
{
    use \App\Traits\BelongsToEtablissement;

    use HasFactory, SoftDeletes;

    protected $table = 'registre_cpn_echo';

    protected $fillable = [
        'etablissement_id',
        'patient_id',
        'date_registre',
        'nom',
        'prenom',
        'age',
        'telephone',
        'adresse',
        'profession',
        'type',
        'rdv_cpn',
        'ddr',
        'dpa',
        'rdv_echo',
        'dpa_echo',
        'gestite',
        'parite',
        'avortement',
        'sa',
        'observations',
        'presentation',
        'biometrie',
        'placenta',
        'liquide_amniotique',
        'compte_rendu',
    ];

    protected $casts = [
        'patient_id' => 'integer',
        'date_registre' => 'date',
        'rdv_cpn' => 'date',
        'ddr' => 'date',
        'dpa' => 'date',
        'rdv_echo' => 'date',
        'dpa_echo' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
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
            'patient_id' => 'nullable|integer|exists:patients,id',
            'date_registre' => 'nullable|date',
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'age' => 'nullable|integer|min:0|max:150',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
            'profession' => 'nullable|string|max:100',
            'type' => 'sometimes|in:CPN,Échographie',
            'rdv_cpn' => 'nullable|date',
            'ddr' => 'nullable|date',
            'dpa' => 'nullable|date',
            'rdv_echo' => 'nullable|date',
            'dpa_echo' => 'nullable|date',
            'gestite' => 'nullable|string|max:10',
            'parite' => 'nullable|string|max:10',
            'avortement' => 'nullable|string|max:10',
            'sa' => 'nullable|string|max:20',
            'observations' => 'nullable|string',
            'presentation' => 'nullable|string',
            'biometrie' => 'nullable|string',
            'placenta' => 'nullable|string',
            'liquide_amniotique' => 'nullable|string',
            'compte_rendu' => 'nullable|string',
        ];
    }

    /**
     * Règles de validation pour la mise à jour
     */
    public static function validationRulesUpdate(): array
    {
        return [
            'etablissement_id' => 'nullable|integer|exists:etablissements,id',
            'patient_id' => 'nullable|integer|exists:patients,id',
            'date_registre' => 'required|date',
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'age' => 'nullable|integer|min:0|max:150',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
            'profession' => 'nullable|string|max:100',
            'type' => 'sometimes|in:CPN,Échographie',
            'rdv_cpn' => 'nullable|date',
            'ddr' => 'nullable|date',
            'dpa' => 'nullable|date',
            'rdv_echo' => 'nullable|date',
            'dpa_echo' => 'nullable|date',
            'gestite' => 'nullable|string|max:10',
            'parite' => 'nullable|string|max:10',
            'avortement' => 'nullable|string|max:10',
            'sa' => 'nullable|string|max:20',
            'observations' => 'nullable|string',
            'presentation' => 'nullable|string',
            'biometrie' => 'nullable|string',
            'placenta' => 'nullable|string',
            'liquide_amniotique' => 'nullable|string',
            'compte_rendu' => 'nullable|string',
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
     * Accesseur pour formater la date du RDV CPN
     */
    public function getRdvCpnFormateAttribute(): string
    {
        return $this->rdv_cpn ? $this->rdv_cpn->format('d M Y') : '';
    }

    /**
     * Accesseur pour formater la date du RDV Echo
     */
    public function getRdvEchoFormateAttribute(): string
    {
        return $this->rdv_echo ? $this->rdv_echo->format('d M Y') : '';
    }

    /**
     * Vérifier si le RDV CPN est à venir ou en retard
     */
    public function getRdvCpnStatusAttribute(): string
    {
        if (!$this->rdv_cpn) {
            return 'non_planifie';
        }

        $today = Carbon::today();
        $rdvDate = Carbon::parse($this->rdv_cpn);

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
     * Vérifier si le RDV Echo est à venir ou en retard
     */
    public function getRdvEchoStatusAttribute(): string
    {
        if (!$this->rdv_echo) {
            return 'non_planifie';
        }

        $today = Carbon::today();
        $rdvDate = Carbon::parse($this->rdv_echo);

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
     * Obtenir les entrées avec RDV CPN à venir (pour alertes)
     */
    public static function getRdvsCpnAvenir($jours = 7)
    {
        return self::whereNotNull('rdv_cpn')
            ->where('rdv_cpn', '<=', Carbon::now()->addDays($jours))
            ->where('rdv_cpn', '>=', Carbon::today())
            ->orderBy('rdv_cpn')
            ->get();
    }

    /**
     * Obtenir les entrées avec RDV Echo à venir (pour alertes)
     */
    public static function getRdvsEchoAvenir($jours = 7)
    {
        return self::whereNotNull('rdv_echo')
            ->where('rdv_echo', '<=', Carbon::now()->addDays($jours))
            ->where('rdv_echo', '>=', Carbon::today())
            ->orderBy('rdv_echo')
            ->get();
    }

    /**
     * Obtenir les entrées avec RDV CPN en retard
     */
    public static function getRdvsCpnEnRetard()
    {
        return self::whereNotNull('rdv_cpn')
            ->where('rdv_cpn', '<', Carbon::today())
            ->orderBy('rdv_cpn', 'desc')
            ->get();
    }

    /**
     * Obtenir les entrées avec RDV Echo en retard
     */
    public static function getRdvsEchoEnRetard()
    {
        return self::whereNotNull('rdv_echo')
            ->where('rdv_echo', '<', Carbon::today())
            ->orderBy('rdv_echo', 'desc')
            ->get();
    }
}

