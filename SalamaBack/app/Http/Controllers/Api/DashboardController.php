<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Consultation;
use App\Models\RegistrePf;
use App\Models\Appointment;
use App\Models\Medicine;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class DashboardController extends Controller
{
    // Cache duration in minutes
    private const CACHE_DURATION = 15;
    private const CACHE_KEY_PREFIX = 'dashboard_stats_';

    /**
     * Récupère l'établissement_id du personnel authentifié ou depuis le token/header d'établissement.
     */
    private function getEtablissementId(): ?int
    {
        // 1. Header direct X-Etablissement-Id
        $headerEtabId = request()->header('X-Etablissement-Id');
        if ($headerEtabId && is_numeric($headerEtabId)) {
            return (int) $headerEtabId;
        }

        // 2. Query string ou body parameter
        if (request()->filled('etablissement_id')) {
            return (int) request()->get('etablissement_id');
        }

        // 3. Utilisateur authentifié (personnel)
        $personnel = auth()->user() ?? request()->user();
        if ($personnel && !empty($personnel->etablissement_id)) {
            return (int) $personnel->etablissement_id;
        }

        // 4. Token d'établissement dans le header (X-Etablissement-Token ou Bearer)
        $token = request()->header('X-Etablissement-Token') ?? request()->bearerToken();
        if ($token) {
            $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                ->orWhere('api_token', $token)
                ->where('is_active', true)
                ->first();
            if ($etablissement) {
                return (int) $etablissement->id;
            }
        }

        return null;
    }

    public function stats(): JsonResponse
    {
        try {
            $etablissementId = $this->getEtablissementId();

            // La clé de cache est spécifique à chaque établissement
            // Clé sans horodatage : le cache doit pouvoir être invalidé au moment où un
        // montant change (paiement, facture). Avec une clé horodatée, l'invalidation
        // visait une clé qui n'était plus utilisée et les montants automatiques
        // restaient invisibles jusqu'au renouvellement (15 min).
        $cacheKey = self::CACHE_KEY_PREFIX . ($etablissementId ?? 'global');

            if (request()->has('nocache') || request()->header('X-No-Cache')) {
                Cache::forget($cacheKey);
            }

            $stats = Cache::remember($cacheKey, 60, function () use ($etablissementId) {
                return $this->computeStats($etablissementId);
            });

            return response()->json([
                'success' => true,
                'data'    => $stats,
                'cached'  => Cache::has($cacheKey),
            ]);

        } catch (\Exception $e) {
            \Log::error('Dashboard stats error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques',
                'data'    => $this->getEmptyStats(),
            ], 500);
        }
    }

    /**
     * Compute all dashboard statistics filtered by établissement.
     */
    private function computeStats(?int $etablissementId): array
    {
        $today        = Carbon::today();
        $sevenDaysAgo = Carbon::now()->subDays(7);

        $patientStats       = $this->getPatientStats($etablissementId);
        $doctorStats        = $this->getDoctorStats($etablissementId);
        $consultationStats  = $this->getConsultationStats($today, $etablissementId);
        $registrePfStats    = $this->getRegistrePfStats($today, $etablissementId);
        $revenueStats       = $this->getRevenueStats($etablissementId);
        $pharmacyStockStats = $this->getPharmacyStockStats($etablissementId);
        $recentData         = $this->getRecentData($sevenDaysAgo, $today, $etablissementId);

        // Patients créés ce mois
        $patientQuery = Patient::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year);
        if ($etablissementId) {
            $patientQuery->where('etablissement_id', $etablissementId);
        }
        $monthlyPatients = $patientQuery->count();

        // Consultations créées ce mois
        $consultQuery = Consultation::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year);
        if ($etablissementId) {
            $consultQuery->where('etablissement_id', $etablissementId);
        }
        $monthlyConsultations = $consultQuery->count();

        $totalRevenue = $revenueStats['monthly_revenue'] ?? 0;
        $allTimeRevenue = $consultationStats['total_revenue'] ?? $totalRevenue;

        // Montants automatiques : ce qui est facturable mais pas encore facturé.
        // Sans ces deux lignes, les prestations tarifées au catalogue (consultations,
        // journées de soins, examens) restaient invisibles du tableau de bord.
        $aFacturer = $this->getMontantsAFacturer($etablissementId);

        $paymentRate  = 0;
        $paid         = $consultationStats['paid_consultations'] ?? 0;
        $unpaid       = $consultationStats['unpaid_consultations'] ?? 0;
        $totalForRate = $paid + $unpaid;
        if ($totalForRate > 0) {
            $paymentRate = (int) round(($paid / $totalForRate) * 100);
        }

        $mapped = [
            'total_patients'           => (int) ($patientStats['patients_count'] ?? 0),
            'patients_actifs'          => (int) ($patientStats['patients_actifs'] ?? 0),
            'new_patients_this_month'  => (int) $monthlyPatients,
            'total_consultations'      => (int) ($consultationStats['consultations_count'] ?? 0),
            'consultations_this_month' => (int) $monthlyConsultations,
            'total_revenue'            => (float) $allTimeRevenue,
            'revenue_this_month'       => (float) $totalRevenue,
            'payment_rate'             => $paymentRate,
            'paid_consultations'       => (int) $paid,
            // Encaissements : uniquement les factures émises
            'montant_facture'         => (float) ($aFacturer['facture'] ?? 0),
            'montant_encaisse'        => (float) ($aFacturer['encaisse'] ?? 0),
            // Prestations tarifées automatiquement et pas encore facturées
            'montant_a_facturer'      => (float) ($aFacturer['a_facturer'] ?? 0),
            'prestations_a_facturer'  => (int) ($aFacturer['prestations'] ?? 0),
        ];

        return array_merge($mapped, $doctorStats, $registrePfStats, $pharmacyStockStats, $recentData);
    }

    /**
 * Montants automatiques du mois en cours.
 *
 * - `a_facturer` : prestations tarifées au catalogue encore au statut « pending »
 *   (elles alimenteront la facture de la session de soins) ;
 * - `facture` / `encaisse` : ce qui a effectivement été facturé et encaissé.
 *
 * @return array{facture: float, encaisse: float, a_facturer: float, prestations: int}
 */
    private function getMontantsAFacturer(?int $etablissementId): array
    {
        $pending = DB::table('billing_items')
            ->where('status', 'pending')
            ->when($etablissementId, fn ($q) => $q->where('etablissement_id', $etablissementId));

        $factures = DB::table('invoices')
            ->whereNotIn('status', ['cancelled', 'draft'])
            ->when($etablissementId, fn ($q) => $q->where('etablissement_id', $etablissementId));

        return [
            'a_facturer'  => round((float) (clone $pending)->sum('total_amount'), 2),
            'prestations' => (clone $pending)->count(),
            'facture'     => round((float) (clone $factures)->whereBetween('invoice_date', [
                Carbon::now()->startOfMonth(),
                Carbon::now()->endOfMonth(),
            ])->sum('total_amount'), 2),
            'encaisse'    => round((float) (clone $factures)->whereBetween('invoice_date', [
                Carbon::now()->startOfMonth(),
                Carbon::now()->endOfMonth(),
            ])->sum('paid_amount'), 2),
        ];
    }

    /**
     * Statistiques patients filtrées par établissement.
     */
    private function getPatientStats(?int $etablissementId): array
    {
        $query = Patient::selectRaw('
            COUNT(*) as patients_count,
            SUM(CASE WHEN sexe = "M" THEN 1 ELSE 0 END) as patients_hommes,
            SUM(CASE WHEN sexe = "F" THEN 1 ELSE 0 END) as patients_femmes,
            SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as patients_today
        ');

        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        $stats = $query->first();

        return [
            'patients_count'  => (int) $stats->patients_count,
            'patients_hommes' => (int) $stats->patients_hommes,
            'patients_femmes' => (int) $stats->patients_femmes,
            'patients_today'  => (int) $stats->patients_today,
            'patients_actifs' => (int) $stats->patients_count,
        ];
    }

    /**
     * Statistiques médecins filtrées par établissement.
     */
    private function getDoctorStats(?int $etablissementId): array
    {
        // Note: withoutGlobalScopes() car la table doctors n'a pas de colonne etablissement_id
        $query = Doctor::withoutGlobalScopes()
            ->selectRaw('
            COUNT(*) as doctors_count,
            COUNT(*) as doctors_actifs,
            SUM(CASE WHEN JSON_EXTRACT(availability, "$.days") LIKE ? THEN 1 ELSE 0 END) as doctors_disponibles_aujourdhui
        ', ['%' . Carbon::now()->format('l') . '%']);

        // Pas de filtrage par etablissement_id pour doctors (colonne inexistante)

        $stats = $query->first();

        return [
            'doctors_count'                    => (int) $stats->doctors_count,
            'doctors_actifs'                   => (int) $stats->doctors_actifs,
            'doctors_disponibles_aujourdhui'   => (int) $stats->doctors_disponibles_aujourdhui,
        ];
    }

    /**
     * Statistiques consultations filtrées par établissement.
     */
    private function getConsultationStats(Carbon $today, ?int $etablissementId): array
    {
        $query = Consultation::selectRaw('
            COUNT(*) as consultations_count,
            SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) as consultations_today,
            COUNT(*) as completed_consultations,
            0 as pending_consultations,
            0 as cancelled_consultations,
            SUM(CASE WHEN statut_paiement = "paye" THEN 1 ELSE 0 END) as paid_consultations,
            SUM(CASE WHEN statut_paiement IN ("impaye", "non_paye") THEN 1 ELSE 0 END) as unpaid_consultations,
            SUM(CASE WHEN statut_paiement = "pending" THEN 1 ELSE 0 END) as pending_payments,
            COALESCE(SUM(CASE WHEN statut_paiement = "paye" AND montant IS NOT NULL THEN montant ELSE 0 END), 0) as total_revenue
        ', [$today->format('Y-m-d')]);

        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        $stats = $query->first();

        return [
            'consultations_count'      => (int) $stats->consultations_count,
            'consultations_today'      => (int) $stats->consultations_today,
            'completed_consultations'  => (int) $stats->completed_consultations,
            'pending_consultations'    => (int) $stats->pending_consultations,
            'cancelled_consultations'  => (int) $stats->cancelled_consultations,
            'paid_consultations'       => (int) $stats->paid_consultations,
            'unpaid_consultations'     => (int) $stats->unpaid_consultations,
            'pending_payments'         => (int) $stats->pending_payments,
            'total_revenue'            => (float) $stats->total_revenue,
        ];
    }

    /**
     * Statistiques Registre PF filtrées par établissement.
     */
    private function getRegistrePfStats(Carbon $today, ?int $etablissementId): array
    {
        $query = RegistrePf::selectRaw('
            COUNT(*) as registre_pf_count,
            SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) as registre_pf_today,
            SUM(CASE WHEN rdv IS NOT NULL AND DATE(rdv) = ? THEN 1 ELSE 0 END) as rdv_aujourdhui,
            SUM(CASE WHEN rdv IS NOT NULL AND DATE(rdv) > CURDATE() AND DATE(rdv) <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as rdv_avenir,
            SUM(CASE WHEN rdv IS NOT NULL AND DATE(rdv) < CURDATE() THEN 1 ELSE 0 END) as rdv_en_retard
        ', [$today->format('Y-m-d'), $today->format('Y-m-d')]);

        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        $stats = $query->first();

        return [
            'registre_pf_count' => (int) $stats->registre_pf_count,
            'registre_pf_today' => (int) $stats->registre_pf_today,
            'rdv_aujourdhui'    => (int) $stats->rdv_aujourdhui,
            'rdv_avenir'        => (int) $stats->rdv_avenir,
            'rdv_en_retard'     => (int) $stats->rdv_en_retard,
        ];
    }

    /**
     * Revenus filtrés par établissement.
     */
    private function getRevenueStats(?int $etablissementId): array
    {
        $query = Consultation::selectRaw('
            COALESCE(SUM(CASE WHEN statut_paiement = "paye" AND montant IS NOT NULL THEN montant ELSE 0 END), 0) as monthly_revenue,
            COUNT(CASE WHEN statut_paiement = "paye" AND montant IS NOT NULL THEN 1 END) as paid_consultations_with_fee
        ')
        ->whereMonth('created_at', Carbon::now()->month)
        ->whereYear('created_at', Carbon::now()->year);

        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        $monthlyRevenue = $query->first();

        return [
            'monthly_revenue'          => (float) $monthlyRevenue->monthly_revenue,
            'average_consultation_fee' => $monthlyRevenue->paid_consultations_with_fee > 0
                ? (float) ($monthlyRevenue->monthly_revenue / $monthlyRevenue->paid_consultations_with_fee)
                : 0,
        ];
    }

    /**
     * Données récentes (consultations du jour, consultations récentes, RDV)
     * filtrées par établissement.
     */
    private function getRecentData(Carbon $sevenDaysAgo, Carbon $today, ?int $etablissementId): array
    {
        // Consultations du jour
        $todayQuery = Consultation::with(['patient:id,nom,prenom'])
            ->whereDate('created_at', $today)
            ->orderBy('created_at', 'asc');

        if ($etablissementId) {
            $todayQuery->where('etablissement_id', $etablissementId);
        }

        $todayConsultations = $todayQuery->get()->map(function ($c) {
            return [
                'id'           => $c->id,
                'patient_name' => $c->patient
                    ? ($c->patient->nom . ' ' . $c->patient->prenom)
                    : ($c->nom ? $c->nom . ' ' . $c->prenom : 'Patient inconnu'),
                'doctor_name'  => 'Dr. ' . ($c->doctor_id ?? 'Non assigné'),
                'date'         => $c->created_at->format('Y-m-d'),
                'time'         => $c->created_at->format('H:i'),
                'reason'       => $c->motif ?? 'Consultation générale',
                'status'       => $c->statut ?? 'completed',
            ];
        });

        // 5 consultations récentes (7 derniers jours)
        $recentQuery = Consultation::with(['patient:id,nom,prenom'])
            ->where('created_at', '>=', $sevenDaysAgo)
            ->orderBy('created_at', 'desc')
            ->take(5);

        if ($etablissementId) {
            $recentQuery->where('etablissement_id', $etablissementId);
        }

        $recentConsultations = $recentQuery->get()->map(function ($c) {
            return [
                'id'              => $c->id,
                'patient_name'    => $c->patient
                    ? ($c->patient->nom . ' ' . $c->patient->prenom)
                    : ($c->nom ? $c->nom . ' ' . $c->prenom : 'Patient inconnu'),
                'patient'         => $c->patient ? ['nom_complet' => ($c->patient->nom . ' ' . $c->patient->prenom)] : ['nom_complet' => ($c->nom ? $c->nom . ' ' . $c->prenom : 'Patient inconnu')],
                'doctor_name'     => 'Dr. ' . ($c->doctor_id ?? 'Non assigné'),
                'date'            => $c->created_at->format('Y-m-d'),
                'time'            => $c->created_at->format('H:i'),
                'reason'          => $c->motif ?? 'Consultation générale',
                'status'          => $c->statut ?? 'completed',
                'statut'          => $c->statut ?? 'completed',
                'statut_paiement' => $c->statut_paiement ?? 'pending',
                'payment_status'  => $c->statut_paiement ?? 'pending',
                'montant'         => $c->montant ?? 0,
                'consultation_fee'=> $c->montant ?? 0,
                'created_at'      => $c->created_at->toISOString(),
            ];
        });

        // Le module rendez-vous est optionnel dans certaines installations.
        $upcomingAppointments = collect();
        if (Schema::hasTable('appointments')) {
            $appointmentQuery = Appointment::withoutGlobalScopes()
                ->with(['patient:id,nom,prenom'])
                ->where('appointment_date', '>', $today)
                ->where('appointment_date', '<=', Carbon::now()->addDays(7))
                ->orderBy('appointment_date')
                ->take(5);

            $upcomingAppointments = $appointmentQuery->get()->map(function ($a) {
                return [
                    'id'           => $a->id,
                    'patient_name' => $a->patient
                        ? ($a->patient->nom . ' ' . $a->patient->prenom)
                        : 'Patient inconnu',
                    'doctor_name'  => 'Dr. ' . ($a->doctor_id ?? 'Non assigné'),
                    'date'         => $a->appointment_date,
                    'time'         => $a->appointment_time ?? '00:00',
                    'type'         => 'Rendez-vous',
                ];
            });
        }

        return [
            'today_consultations'  => $todayConsultations,
            'recent_consultations' => $recentConsultations,
            'upcoming_appointments'=> $upcomingAppointments,
        ];
    }

    /**
     * Stock pharmacie filtré par établissement.
     */
    private function getPharmacyStockStats(?int $etablissementId): array
    {
        // Désactiver le scope global pour utiliser notre propre filtrage
        $query = Medicine::withoutGlobalScope('etablissement');
        
        // Filtrer par établissement si un etablissementId est fourni
        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }
        
        $totalMedicines = $query->count();
        
        // Stock bas
        $stockBasQuery = Medicine::withoutGlobalScope('etablissement');
        if ($etablissementId) {
            $stockBasQuery->where('etablissement_id', $etablissementId);
        }
        $stockBas = $stockBasQuery->whereRaw('
            COALESCE(quantite, stock_quantity, 0) > 0
            AND COALESCE(quantite, stock_quantity, 0) <= COALESCE(seuil_alerte, min_stock_level, 0)
        ')->count();
        
        // Rupture
        $ruptureQuery = Medicine::withoutGlobalScope('etablissement');
        if ($etablissementId) {
            $ruptureQuery->where('etablissement_id', $etablissementId);
        }
        $rupture = $ruptureQuery->whereRaw('COALESCE(quantite, stock_quantity, 0) = 0')->count();
        
        // Expirés
        $expiredQuery = Medicine::withoutGlobalScope('etablissement');
        if ($etablissementId) {
            $expiredQuery->where('etablissement_id', $etablissementId);
        }
        $expired = $expiredQuery->whereRaw('COALESCE(date_expiration, expiry_date) < ?', [now()])->count();
        
        // Expiration bientôt
        $expiringSoonQuery = Medicine::withoutGlobalScope('etablissement');
        if ($etablissementId) {
            $expiringSoonQuery->where('etablissement_id', $etablissementId);
        }
        $expiringSoon = $expiringSoonQuery->whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)])->count();

        // Mouvements récents
        $movementsQuery = StockMovement::withoutGlobalScope('etablissement')->with('medicine:id,nom');
        if ($etablissementId) {
            $movementsQuery->where('etablissement_id', $etablissementId);
        }
        $recentMovements = $movementsQuery->orderBy('created_at', 'desc')
            ->take(10)
            ->get()
            ->map(fn($m) => [
                'id'          => $m->id,
                'medicine'    => $m->medicine?->nom ?? 'Inconnu',
                'type'        => $m->type,
                'type_libelle'=> $m->type_libelle,
                'quantite'    => $m->quantite,
                'stock_apres' => $m->stock_apres,
                'motif'       => $m->motif,
                'date'        => $m->created_at->format('Y-m-d H:i'),
            ]);

        return [
            'medicines_total'          => $totalMedicines,
            'medicines_stock_bas'      => $stockBas,
            'medicines_rupture'        => $rupture,
            'medicines_expired'        => $expired,
            'medicines_expiring_soon'  => $expiringSoon,
            'stock_mouvements_recents' => $recentMovements,
        ];
    }

    private function getEmptyStats(): array
    {
        return [
            'patients_count'                 => 0,
            'patients_hommes'                => 0,
            'patients_femmes'                => 0,
            'patients_today'                 => 0,
            'patients_actifs'                => 0,
            'total_patients'                 => 0,
            'new_patients_this_month'        => 0,
            'doctors_count'                  => 0,
            'doctors_actifs'                 => 0,
            'doctors_disponibles_aujourdhui' => 0,
            'consultations_count'            => 0,
            'consultations_today'            => 0,
            'total_consultations'            => 0,
            'consultations_this_month'       => 0,
            'completed_consultations'        => 0,
            'pending_consultations'          => 0,
            'cancelled_consultations'        => 0,
            'paid_consultations'             => 0,
            'unpaid_consultations'           => 0,
            'pending_payments'               => 0,
            'total_revenue'                  => 0,
            'revenue_this_month'             => 0,
            'payment_rate'                   => 0,
            'monthly_revenue'                => 0,
            'average_consultation_fee'       => 0,
            'registre_pf_count'              => 0,
            'registre_pf_today'              => 0,
            'rdv_aujourdhui'                 => 0,
            'rdv_avenir'                     => 0,
            'rdv_en_retard'                  => 0,
            'medicines_total'                => 0,
            'medicines_stock_bas'            => 0,
            'medicines_rupture'              => 0,
            'medicines_expired'              => 0,
            'medicines_expiring_soon'        => 0,
            'stock_mouvements_recents'       => [],
            'today_consultations'            => [],
            'recent_consultations'           => [],
            'upcoming_appointments'          => [],
        ];
    }

    /**
     * Statistiques mensuelles pour les graphiques, filtrées par établissement.
     */
    public function monthlyStats(): JsonResponse
    {
        try {
            $etablissementId = $this->getEtablissementId();
            $cacheKey = 'dashboard_monthly_stats_' . ($etablissementId ?? 'global');

            if (request()->has('nocache') || request()->header('X-No-Cache')) {
                Cache::forget($cacheKey);
            }

            $stats = Cache::remember($cacheKey, 15 * 60, function () use ($etablissementId) {
                // Initialiser les 6 derniers mois avec des valeurs à 0
                $months = [];
                for ($i = 5; $i >= 0; $i--) {
                    $monthKey = Carbon::now()->subMonths($i)->format('Y-m');
                    $months[$monthKey] = [
                        'month'               => $monthKey,
                        'consultations_count' => 0,
                        'revenue'             => 0.0,
                    ];
                }

                $query = Consultation::selectRaw('
                    DATE_FORMAT(COALESCE(created_at, date), "%Y-%m") as month,
                    COUNT(*) as consultations_count,
                    COALESCE(SUM(CASE WHEN statut_paiement = "paye" THEN COALESCE(montant, 0) ELSE 0 END), 0) as revenue
                ')
                ->where(function($q) {
                    $startDate = Carbon::now()->subMonths(6)->startOfMonth();
                    $q->where('created_at', '>=', $startDate)
                      ->orWhere('date', '>=', $startDate);
                })
                ->groupBy('month')
                ->orderBy('month');

                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }

                $results = $query->get();

                foreach ($results as $row) {
                    if (!empty($row->month)) {
                        $months[$row->month] = [
                            'month'               => $row->month,
                            'consultations_count' => (int) $row->consultations_count,
                            'revenue'             => (float) $row->revenue,
                        ];
                    }
                }

                ksort($months);
                return array_values($months);
            });

            return response()->json([
                'success' => true,
                'data'    => $stats,
            ]);

        } catch (\Exception $e) {
            \Log::error('Dashboard monthly stats error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques mensuelles: ' . $e->getMessage(),
                'data'    => [],
            ], 500);
        }
    }

    /**
     * Vider le cache du tableau de bord (pour l'établissement courant).
     */
    public function clearCache(): JsonResponse
    {
        try {
            self::purgerCache($this->getEtablissementId());

            return response()->json([
                'success' => true,
                'message' => 'Cache du tableau de bord vidé avec succès',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du vidage du cache: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Invalide les caches du tableau de bord après tout changement financier
     * (paiement d'une consultation, facture émise ou annulée, encaissement).
     * Sans cela, les montants automatiques restaient invisibles jusqu'au
     * renouvellement automatique du cache.
     */
    public static function purgerCache(?int $etablissementId = null): void
    {
        $cible = $etablissementId ?? 'global';

        Cache::forget(self::CACHE_KEY_PREFIX . $cible);
        Cache::forget('dashboard_monthly_stats_' . $cible);
    }
}
