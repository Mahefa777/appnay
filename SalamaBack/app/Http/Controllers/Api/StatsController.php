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
use Illuminate\Support\Facades\DB;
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

    public function overview(?string $period = null): JsonResponse
    {
        try {
            $range = $this->getDateRange($period);

            $totalPatients    = Patient::count();
            $totalConsults    = Consultation::count();
            $totalRevenue     = Consultation::where('statut_paiement', 'paye')->sum('montant');
            $totalPersonnel   = Personnel::count();
            $totalMedicines   = Medicine::count();
            $totalRdvs        = Rdv::count();
            $totalPf          = RegistrePf::count();

            $newPatients     = Patient::where('created_at', '>=', $range['start'])->count();
            $consultsPeriod  = Consultation::where('created_at', '>=', $range['start'])->count();
            $revenuePeriod   = Consultation::where('statut_paiement', 'paye')
                                ->where('created_at', '>=', $range['start'])
                                ->sum('montant');
            $rdvsPeriod      = Rdv::where('created_at', '>=', $range['start'])->count();

            $payeCount    = Consultation::where('statut_paiement', 'paye')->count();
            $impayeCount  = Consultation::where('statut_paiement', 'impaye')->count();
            $pendingCount = Consultation::where('statut_paiement', 'pending')->count();
            $totalPay     = $payeCount + $impayeCount + $pendingCount;
            $paymentRate  = $totalPay > 0 ? round(($payeCount / $totalPay) * 100, 1) : 0;

            $rdvStats = [
                'planifies' => Rdv::where('statut', 'planifié')->count(),
                'confirmes' => Rdv::where('statut', 'confirmé')->count(),
                'effectues' => Rdv::where('statut', 'effectué')->count(),
                'annules'   => Rdv::where('statut', 'annulé')->count(),
            ];

            $stockStats = [
                'total'       => $totalMedicines,
                'rupture'     => Medicine::where(function ($q) {
                                    $q->where('quantite', '<=', 0)
                                      ->orWhereNull('quantite');
                                })->count(),
                'faible'      => Medicine::where(function ($q) {
                                    $q->whereRaw('quantite > 0')
                                      ->whereRaw('quantite <= seuil_alerte');
                                })->count(),
                'disponible'  => Medicine::where(function ($q) {
                                    $q->whereRaw('quantite > seuil_alerte')
                                      ->orWhereNull('seuil_alerte');
                                })->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => [
                    'patients' => [
                        'total'       => $totalPatients,
                        'nouveaux'    => $newPatients,
                        'hommes'      => Patient::where('sexe', 'M')->count(),
                        'femmes'      => Patient::where('sexe', 'F')->count(),
                    ],
                    'consultations' => [
                        'total'           => $totalConsults,
                        'periode'         => $consultsPeriod,
                        'terminees'       => Consultation::where('statut', 'completed')->count(),
                        'en_attente'      => Consultation::where('statut', 'pending')->count(),
                        'annulees'        => Consultation::where('statut', 'cancelled')->count(),
                    ],
                    'revenus' => [
                        'total'        => $totalRevenue,
                        'periode'      => $revenuePeriod,
                        'taux_paiement' => $paymentRate,
                        'payees'       => $payeCount,
                        'impayees'     => $impayeCount,
                        'en_attente'   => $pendingCount,
                    ],
                    'personnel' => [
                        'total' => $totalPersonnel,
                    ],
                    'rdv' => $rdvStats,
                    'stock' => $stockStats,
                    'registre_pf' => [
                        'total'   => $totalPf,
                        'periode' => RegistrePf::where('created_at', '>=', $range['start'])->count(),
                    ],
                    'periode' => $range['days'] . ' jours',
                ]
            ]);
        } catch (\Exception $e) {
            \Log::error('Stats overview error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function consultations(?string $period = null): JsonResponse
    {
        try {
            $range = $this->getDateRange($period);

            $monthly = Consultation::selectRaw('
                    DATE_FORMAT(created_at, "%Y-%m") as mois,
                    COUNT(*) as total,
                    SUM(CASE WHEN statut = "completed" THEN 1 ELSE 0 END) as terminees,
                    SUM(CASE WHEN statut = "pending" THEN 1 ELSE 0 END) as en_attente,
                    SUM(CASE WHEN statut = "cancelled" THEN 1 ELSE 0 END) as annulees
                ')
                ->where('created_at', '>=', $range['start'])
                ->groupBy('mois')
                ->orderBy('mois')
                ->get();

            $typeStats = Consultation::selectRaw('
                    COALESCE(type_consultation, "Non spécifié") as type,
                    COUNT(*) as total
                ')
                ->where('created_at', '>=', $range['start'])
                ->groupBy('type')
                ->orderByDesc('total')
                ->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'mensuel'   => $monthly,
                    'par_type'  => $typeStats,
                    'total'     => Consultation::where('created_at', '>=', $range['start'])->count(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function revenus(?string $period = null): JsonResponse
    {
        try {
            $range = $this->getDateRange($period);

            $monthly = Consultation::selectRaw('
                    DATE_FORMAT(created_at, "%Y-%m") as mois,
                    SUM(CASE WHEN statut_paiement = "paye" THEN montant ELSE 0 END) as paye,
                    SUM(CASE WHEN statut_paiement = "impaye" THEN montant ELSE 0 END) as impaye,
                    SUM(montant) as total
                ')
                ->where('created_at', '>=', $range['start'])
                ->groupBy('mois')
                ->orderBy('mois')
                ->get();

            $byPaymentStatus = [
                'paye'    => Consultation::where('statut_paiement', 'paye')
                                ->where('created_at', '>=', $range['start'])->count(),
                'impaye'  => Consultation::where('statut_paiement', 'impaye')
                                ->where('created_at', '>=', $range['start'])->count(),
                'pending' => Consultation::where('statut_paiement', 'pending')
                                ->where('created_at', '>=', $range['start'])->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => [
                    'mensuel'          => $monthly,
                    'statut_paiement'  => $byPaymentStatus,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function patients(?string $period = null): JsonResponse
    {
        try {
            $range = $this->getDateRange($period);

            $genderStats = Patient::selectRaw('sexe, COUNT(*) as total')
                ->where('created_at', '>=', $range['start'])
                ->groupBy('sexe')
                ->get();

            $ageGroups = [
                '0-17'  => Patient::where('created_at', '>=', $range['start'])
                            ->where('age', '>=', 0)->where('age', '<=', 17)->count(),
                '18-30' => Patient::where('created_at', '>=', $range['start'])
                            ->where('age', '>=', 18)->where('age', '<=', 30)->count(),
                '31-50' => Patient::where('created_at', '>=', $range['start'])
                            ->where('age', '>=', 31)->where('age', '<=', 50)->count(),
                '51+'   => Patient::where('created_at', '>=', $range['start'])
                            ->where('age', '>=', 51)->count(),
            ];

            $monthly = Patient::selectRaw('
                    DATE_FORMAT(created_at, "%Y-%m") as mois,
                    COUNT(*) as total
                ')
                ->where('created_at', '>=', $range['start'])
                ->groupBy('mois')
                ->orderBy('mois')
                ->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'par_sexe'    => $genderStats,
                    'par_age'     => $ageGroups,
                    'mensuel'     => $monthly,
                    'total'       => Patient::where('created_at', '>=', $range['start'])->count(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function rdv(?string $period = null): JsonResponse
    {
        try {
            $range = $this->getDateRange($period);

            $monthly = Rdv::selectRaw('
                    DATE_FORMAT(date_rdv, "%Y-%m") as mois,
                    COUNT(*) as total
                ')
                ->where('date_rdv', '>=', $range['start'])
                ->groupBy('mois')
                ->orderBy('mois')
                ->get();

            $byStatut = [
                'planifié' => Rdv::where('statut', 'planifié')->count(),
                'confirmé' => Rdv::where('statut', 'confirmé')->count(),
                'effectué' => Rdv::where('statut', 'effectué')->count(),
                'annulé'   => Rdv::where('statut', 'annulé')->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => [
                    'mensuel'    => $monthly,
                    'par_statut' => $byStatut,
                    'total'      => Rdv::where('date_rdv', '>=', $range['start'])->count(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
