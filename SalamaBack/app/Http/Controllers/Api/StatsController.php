<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\Consultation;
use App\Models\Rdv;
use App\Models\Medicine;
use App\Models\Personnel;
use App\Models\RegistrePf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;

class StatsController extends Controller
{
    private function getDateRange(?string $period): array
    {
        $days = match ($period) {
            '7'    => 7,
            '30'   => 30,
            '90'   => 90,
            '365'  => 365,
            default => 30,
        };
        return [
            'start' => Carbon::now()->subDays($days),
            'end'   => Carbon::now(),
            'days'  => $days,
        ];
    }

    /** Récupère l'etablissement_id du personnel connecté */
    private function getEtabId(Request $request): ?int
    {
        $p = auth()->user() ?? $request->user();
        return $p?->etablissement_id ? (int) $p->etablissement_id : null;
    }

    public function overview(Request $request, ?string $period = null): JsonResponse
    {
        try {
            $etabId   = $this->getEtabId($request);
            $period   = $request->get('period', $period ?? '30');
            $cacheKey = 'stats_overview_' . ($etabId ?? 'global') . '_' . $period;

            $data = Cache::remember($cacheKey, 300, function () use ($period, $etabId) {
                $range = $this->getDateRange($period);

                $patientStats = Patient::selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as nouveaux,
                    SUM(CASE WHEN sexe = "M" THEN 1 ELSE 0 END) as hommes,
                    SUM(CASE WHEN sexe = "F" THEN 1 ELSE 0 END) as femmes
                ', [$range['start']])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                $consultStats = Consultation::selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as periode,
                    SUM(CASE WHEN statut = "completed" THEN 1 ELSE 0 END) as terminees,
                    SUM(CASE WHEN statut = "pending" THEN 1 ELSE 0 END) as en_attente,
                    SUM(CASE WHEN statut = "cancelled" THEN 1 ELSE 0 END) as annulees,
                    SUM(CASE WHEN statut_paiement = "paye" THEN 1 ELSE 0 END) as payees,
                    SUM(CASE WHEN statut_paiement = "impaye" THEN 1 ELSE 0 END) as impayees,
                    SUM(CASE WHEN statut_paiement = "pending" THEN 1 ELSE 0 END) as pending_paiement,
                    SUM(CASE WHEN statut_paiement = "paye" THEN montant ELSE 0 END) as revenu_total,
                    SUM(CASE WHEN statut_paiement = "paye" AND created_at >= ? THEN montant ELSE 0 END) as revenu_periode
                ', [$range['start'], $range['start']])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                $rdvStats = Rdv::selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as periode,
                    SUM(CASE WHEN statut = "planifié" THEN 1 ELSE 0 END) as planifies,
                    SUM(CASE WHEN statut = "confirmé" THEN 1 ELSE 0 END) as confirmes,
                    SUM(CASE WHEN statut = "effectué" THEN 1 ELSE 0 END) as effectues,
                    SUM(CASE WHEN statut = "annulé" THEN 1 ELSE 0 END) as annules
                ', [$range['start']])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                $medStats = Medicine::selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN quantite IS NULL OR quantite <= 0 THEN 1 ELSE 0 END) as rupture,
                    SUM(CASE WHEN quantite > 0 AND quantite <= seuil_alerte THEN 1 ELSE 0 END) as faible,
                    SUM(CASE WHEN quantite > seuil_alerte OR seuil_alerte IS NULL THEN 1 ELSE 0 END) as disponible
                ')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                $personnelCount = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))->count();

                $pfStats = RegistrePf::selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as periode
                ', [$range['start']])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                $payeCount    = (int) $consultStats->payees;
                $impayeCount  = (int) $consultStats->impayees;
                $pendingCount = (int) $consultStats->pending_paiement;
                $totalPay     = $payeCount + $impayeCount + $pendingCount;
                $paymentRate  = $totalPay > 0 ? round(($payeCount / $totalPay) * 100, 1) : 0;

                return [
                    'patients' => [
                        'total'    => (int) ($patientStats->total ?? 0),
                        'nouveaux' => (int) ($patientStats->nouveaux ?? 0),
                        'hommes'   => (int) ($patientStats->hommes ?? 0),
                        'femmes'   => (int) ($patientStats->femmes ?? 0),
                    ],
                    'consultations' => [
                        'total'      => (int) ($consultStats->total ?? 0),
                        'periode'    => (int) ($consultStats->periode ?? 0),
                        'terminees'  => (int) ($consultStats->terminees ?? 0),
                        'en_attente' => (int) ($consultStats->en_attente ?? 0),
                        'annulees'   => (int) ($consultStats->annulees ?? 0),
                    ],
                    'revenus' => [
                        'total'         => (float) ($consultStats->revenu_total ?? 0),
                        'periode'       => (float) ($consultStats->revenu_periode ?? 0),
                        'taux_paiement' => $paymentRate,
                        'payees'        => $payeCount,
                        'impayees'      => $impayeCount,
                        'en_attente'    => $pendingCount,
                    ],
                    'personnel'   => ['total' => $personnelCount],
                    'rdv' => [
                        'planifies' => (int) ($rdvStats->planifies ?? 0),
                        'confirmes' => (int) ($rdvStats->confirmes ?? 0),
                        'effectues' => (int) ($rdvStats->effectues ?? 0),
                        'annules'   => (int) ($rdvStats->annules ?? 0),
                    ],
                    'stock' => [
                        'total'      => (int) ($medStats->total ?? 0),
                        'rupture'    => (int) ($medStats->rupture ?? 0),
                        'faible'     => (int) ($medStats->faible ?? 0),
                        'disponible' => (int) ($medStats->disponible ?? 0),
                    ],
                    'registre_pf' => [
                        'total'   => (int) ($pfStats->total ?? 0),
                        'periode' => (int) ($pfStats->periode ?? 0),
                    ],
                    'periode' => $range['days'] . ' jours',
                ];
            });

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            \Log::error('Stats overview error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function consultations(Request $request, ?string $period = null): JsonResponse
    {
        try {
            $etabId   = $this->getEtabId($request);
            $period   = $request->get('period', $period ?? '30');
            $cacheKey = 'stats_consultations_' . ($etabId ?? 'global') . '_' . $period;

            $data = Cache::remember($cacheKey, 300, function () use ($period, $etabId) {
                $range = $this->getDateRange($period);

                $monthly = Consultation::selectRaw('
                        DATE_FORMAT(created_at, "%Y-%m") as mois,
                        COUNT(*) as total,
                        SUM(CASE WHEN statut = "completed" THEN 1 ELSE 0 END) as terminees,
                        SUM(CASE WHEN statut = "pending" THEN 1 ELSE 0 END) as en_attente,
                        SUM(CASE WHEN statut = "cancelled" THEN 1 ELSE 0 END) as annulees
                    ')
                    ->where('created_at', '>=', $range['start'])
                    ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                    ->groupBy('mois')->orderBy('mois')->get();

                $typeStats = Consultation::selectRaw('
                        COALESCE(type_consultation, "Non spécifié") as type,
                        COUNT(*) as total
                    ')
                    ->where('created_at', '>=', $range['start'])
                    ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                    ->groupBy('type')->orderByDesc('total')->get();

                return [
                    'mensuel'  => $monthly,
                    'par_type' => $typeStats,
                    'total'    => $monthly->sum('total'),
                ];
            });

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function revenus(Request $request, ?string $period = null): JsonResponse
    {
        try {
            $etabId   = $this->getEtabId($request);
            $period   = $request->get('period', $period ?? '30');
            $cacheKey = 'stats_revenus_' . ($etabId ?? 'global') . '_' . $period;

            $data = Cache::remember($cacheKey, 300, function () use ($period, $etabId) {
                $range = $this->getDateRange($period);

                $monthly = Consultation::selectRaw('
                        DATE_FORMAT(created_at, "%Y-%m") as mois,
                        SUM(CASE WHEN statut_paiement = "paye" THEN montant ELSE 0 END) as paye,
                        SUM(CASE WHEN statut_paiement = "impaye" THEN montant ELSE 0 END) as impaye,
                        SUM(montant) as total
                    ')
                    ->where('created_at', '>=', $range['start'])
                    ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                    ->groupBy('mois')->orderBy('mois')->get();

                return [
                    'mensuel' => $monthly,
                    'statut_paiement' => [
                        'paye'    => $monthly->sum('paye') > 0
                            ? $monthly->sum('paye')
                            : (int) Consultation::where('statut_paiement', 'paye')
                                ->where('created_at', '>=', $range['start'])
                                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                ->count(),
                        'impaye'  => $monthly->sum('impaye') > 0
                            ? $monthly->sum('impaye')
                            : (int) Consultation::where('statut_paiement', 'impaye')
                                ->where('created_at', '>=', $range['start'])
                                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                ->count(),
                        'pending' => 0,
                    ],
                ];
            });

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function patients(Request $request, ?string $period = null): JsonResponse
    {
        try {
            $etabId   = $this->getEtabId($request);
            $period   = $request->get('period', $period ?? '30');
            $cacheKey = 'stats_patients_' . ($etabId ?? 'global') . '_' . $period;

            $data = Cache::remember($cacheKey, 300, function () use ($period, $etabId) {
                $range = $this->getDateRange($period);

                $genderStats = Patient::selectRaw('sexe, COUNT(*) as total')
                    ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                    ->groupBy('sexe')->get();

                $ageGroups = Patient::selectRaw('
                    SUM(CASE WHEN age >= 0 AND age <= 17 THEN 1 ELSE 0 END) as _0_17,
                    SUM(CASE WHEN age >= 18 AND age <= 30 THEN 1 ELSE 0 END) as _18_30,
                    SUM(CASE WHEN age >= 31 AND age <= 50 THEN 1 ELSE 0 END) as _31_50,
                    SUM(CASE WHEN age >= 51 THEN 1 ELSE 0 END) as _51_plus
                ')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                $monthly = Patient::selectRaw('
                        DATE_FORMAT(created_at, "%Y-%m") as mois,
                        COUNT(*) as total
                    ')
                    ->where('created_at', '>=', $range['start'])
                    ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                    ->groupBy('mois')->orderBy('mois')->get();

                return [
                    'par_sexe' => $genderStats,
                    'par_age'  => [
                        '0-17'  => (int) ($ageGroups->_0_17 ?? 0),
                        '18-30' => (int) ($ageGroups->_18_30 ?? 0),
                        '31-50' => (int) ($ageGroups->_31_50 ?? 0),
                        '51+'   => (int) ($ageGroups->_51_plus ?? 0),
                    ],
                    'mensuel' => $monthly,
                    'total'   => $monthly->sum('total'),
                ];
            });

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function rdv(Request $request, ?string $period = null): JsonResponse
    {
        try {
            $etabId   = $this->getEtabId($request);
            $period   = $request->get('period', $period ?? '30');
            $cacheKey = 'stats_rdv_' . ($etabId ?? 'global') . '_' . $period;

            $data = Cache::remember($cacheKey, 300, function () use ($period, $etabId) {
                $range = $this->getDateRange($period);

                $monthly = Rdv::selectRaw('
                        DATE_FORMAT(date_rdv, "%Y-%m") as mois,
                        COUNT(*) as total
                    ')
                    ->where('date_rdv', '>=', $range['start'])
                    ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                    ->groupBy('mois')->orderBy('mois')->get();

                $byStatut = Rdv::selectRaw('
                    SUM(CASE WHEN statut = "planifié" THEN 1 ELSE 0 END) as planifie,
                    SUM(CASE WHEN statut = "confirmé" THEN 1 ELSE 0 END) as confirme,
                    SUM(CASE WHEN statut = "effectué" THEN 1 ELSE 0 END) as effectue,
                    SUM(CASE WHEN statut = "annulé" THEN 1 ELSE 0 END) as annule,
                    COUNT(*) as total
                ')
                ->where('date_rdv', '>=', $range['start'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->first();

                return [
                    'mensuel'    => $monthly,
                    'par_statut' => [
                        'planifié' => (int) ($byStatut->planifie ?? 0),
                        'confirmé' => (int) ($byStatut->confirme ?? 0),
                        'effectué' => (int) ($byStatut->effectue ?? 0),
                        'annulé'   => (int) ($byStatut->annule ?? 0),
                    ],
                    'total' => (int) ($byStatut->total ?? 0),
                ];
            });

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
