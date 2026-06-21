<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Consultation;
use App\Models\RegistrePf;
use App\Models\Appointment;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    // Cache duration in minutes
    private const CACHE_DURATION = 15;
    private const CACHE_KEY_PREFIX = 'dashboard_stats_';

    public function stats(): JsonResponse
    {
        try {
            // Use cache for expensive queries
            $cacheKey = self::CACHE_KEY_PREFIX . date('Y-m-d-H');
            
            $stats = Cache::remember($cacheKey, self::CACHE_DURATION * 60, function () {
                return $this->computeStats();
            });

            return response()->json([
                'success' => true,
                'data' => $stats,
                'cached' => Cache::has($cacheKey)
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Dashboard stats error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques',
                'data' => $this->getEmptyStats()
            ], 500);
        }
    }

    /**
     * Compute all dashboard statistics with optimized queries
     */
    private function computeStats(): array
    {
        $today = Carbon::today();
        $sevenDaysAgo = Carbon::now()->subDays(7);

        // Use single queries for better performance
        $patientStats = $this->getPatientStats();
        $doctorStats = $this->getDoctorStats();
        $consultationStats = $this->getConsultationStats($today);
        $registrePfStats = $this->getRegistrePfStats($today);
        $revenueStats = $this->getRevenueStats();
        
        // Get recent data with optimized queries
        $recentData = $this->getRecentData($sevenDaysAgo, $today);

        // Map to frontend-friendly keys used by Salama_front
        $monthlyPatients = Patient::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->count();

        $monthlyConsultations = Consultation::whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->count();

        $totalRevenue = $revenueStats['monthly_revenue'] ?? 0;

        $paymentRate = 0;
        $paid = $consultationStats['paid_consultations'] ?? 0;
        $unpaid = $consultationStats['unpaid_consultations'] ?? 0;
        $totalForRate = $paid + $unpaid;
        if ($totalForRate > 0) {
            $paymentRate = (int) round(($paid / $totalForRate) * 100);
        }

        $mapped = [
            'total_patients' => (int) ($patientStats['patients_count'] ?? 0),
            'patients_actifs' => (int) ($patientStats['patients_actifs'] ?? 0),
            'new_patients_this_month' => (int) $monthlyPatients,
            'total_consultations' => (int) ($consultationStats['consultations_count'] ?? 0),
            'consultations_this_month' => (int) $monthlyConsultations,
            'total_revenue' => (float) $totalRevenue,
            'revenue_this_month' => (float) $totalRevenue,
            'payment_rate' => $paymentRate,
            'paid_consultations' => (int) $paid,
        ];

        return array_merge($mapped, $doctorStats, $registrePfStats, $recentData);
    }

    /**
     * Get patient statistics with single query
     */
    private function getPatientStats(): array
    {
        $stats = Patient::selectRaw('
            COUNT(*) as patients_count,
            SUM(CASE WHEN gender = "male" OR gender = "M" THEN 1 ELSE 0 END) as patients_hommes,
            SUM(CASE WHEN gender = "female" OR gender = "F" THEN 1 ELSE 0 END) as patients_femmes,
            SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as patients_today
        ')->first();

        return [
            'patients_count' => (int) $stats->patients_count,
            'patients_hommes' => (int) $stats->patients_hommes,
            'patients_femmes' => (int) $stats->patients_femmes,
            'patients_today' => (int) $stats->patients_today,
            'patients_actifs' => (int) $stats->patients_count,
        ];
    }

    /**
     * Get doctor statistics with single query
     */
    private function getDoctorStats(): array
    {
        $stats = Doctor::selectRaw('
            COUNT(*) as doctors_count,
            0 as doctors_actifs,
            SUM(CASE WHEN JSON_EXTRACT(availability, "$.days") LIKE ? THEN 1 ELSE 0 END) as doctors_disponibles_aujourdhui
        ', [ '%' . Carbon::now()->format('l') . '%' ])->first();

        return [
            'doctors_count' => (int) $stats->doctors_count,
            'doctors_actifs' => 0,
            'doctors_disponibles_aujourdhui' => (int) $stats->doctors_disponibles_aujourdhui,
        ];
    }

    /**
     * Get consultation statistics with optimized query
     */
    private function getConsultationStats(Carbon $today): array
    {
        $stats = Consultation::selectRaw('
            COUNT(*) as consultations_count,
            SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) as consultations_today,
            SUM(CASE WHEN statut = "completed" THEN 1 ELSE 0 END) as completed_consultations,
            SUM(CASE WHEN statut = "pending" THEN 1 ELSE 0 END) as pending_consultations,
            SUM(CASE WHEN statut = "cancelled" THEN 1 ELSE 0 END) as cancelled_consultations,
            SUM(CASE WHEN statut_paiement = "paye" THEN 1 ELSE 0 END) as paid_consultations,
            SUM(CASE WHEN statut_paiement = "unpaid" THEN 1 ELSE 0 END) as unpaid_consultations,
            SUM(CASE WHEN statut_paiement = "pending" THEN 1 ELSE 0 END) as pending_payments,
            COALESCE(SUM(CASE WHEN statut_paiement = "paye" AND montant IS NOT NULL THEN montant ELSE 0 END), 0) as total_revenue
        ', [$today->format('Y-m-d')])->first();

        return [
            'consultations_count' => (int) $stats->consultations_count,
            'consultations_today' => (int) $stats->consultations_today,
            'completed_consultations' => (int) $stats->completed_consultations,
            'pending_consultations' => (int) $stats->pending_consultations,
            'cancelled_consultations' => (int) $stats->cancelled_consultations,
            'paid_consultations' => (int) $stats->paid_consultations,
            'unpaid_consultations' => (int) $stats->unpaid_consultations,
            'pending_payments' => (int) $stats->pending_payments,
            'total_revenue' => (float) $stats->total_revenue,
        ];
    }

    /**
     * Get Registre PF statistics
     */
    private function getRegistrePfStats(Carbon $today): array
    {
        $stats = RegistrePf::selectRaw('
            COUNT(*) as registre_pf_count,
            SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) as registre_pf_today,
            SUM(CASE WHEN rdv IS NOT NULL AND DATE(rdv) = ? THEN 1 ELSE 0 END) as rdv_aujourdhui,
            SUM(CASE WHEN rdv IS NOT NULL AND DATE(rdv) > CURDATE() AND DATE(rdv) <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as rdv_avenir,
            SUM(CASE WHEN rdv IS NOT NULL AND DATE(rdv) < CURDATE() THEN 1 ELSE 0 END) as rdv_en_retard
        ', [$today->format('Y-m-d'), $today->format('Y-m-d')])->first();

        return [
            'registre_pf_count' => (int) $stats->registre_pf_count,
            'registre_pf_today' => (int) $stats->registre_pf_today,
            'rdv_aujourdhui' => (int) $stats->rdv_aujourdhui,
            'rdv_avenir' => (int) $stats->rdv_avenir,
            'rdv_en_retard' => (int) $stats->rdv_en_retard,
        ];
    }

    /**
     * Get revenue statistics
     */
    private function getRevenueStats(): array
    {
        $monthlyRevenue = Consultation::selectRaw('
            COALESCE(SUM(CASE WHEN statut_paiement = "paye" AND montant IS NOT NULL THEN montant ELSE 0 END), 0) as monthly_revenue,
            COUNT(CASE WHEN statut_paiement = "paye" AND montant IS NOT NULL THEN 1 END) as paid_consultations_with_fee
        ')
        ->whereMonth('created_at', Carbon::now()->month)
        ->whereYear('created_at', Carbon::now()->year)
        ->first();

        return [
            'monthly_revenue' => (float) $monthlyRevenue->monthly_revenue,
            'average_consultation_fee' => $monthlyRevenue->paid_consultations_with_fee > 0 
                ? (float) ($monthlyRevenue->monthly_revenue / $monthlyRevenue->paid_consultations_with_fee)
                : 0,
        ];
    }

    /**
     * Get recent data with optimized queries
     */
    private function getRecentData(Carbon $sevenDaysAgo, Carbon $today): array
    {
        // Get today's consultations with single query
        $todayConsultations = Consultation::with(['patient:id,nom,prenom'])
            ->whereDate('created_at', $today)
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(function ($consultation) {
                return [
                    'id' => $consultation->id,
                    'patient_name' => $consultation->patient 
                        ? ($consultation->patient->nom . ' ' . $consultation->patient->prenom)
                        : 'Patient inconnu',
                    'doctor_name' => 'Dr. ' . ($consultation->doctor_id ?? 'Non assigné'),
                    'date' => $consultation->created_at->format('Y-m-d'),
                    'time' => $consultation->created_at->format('H:i'),
                    'reason' => $consultation->motif ?? 'Consultation générale',
                    'status' => $consultation->statut ?? 'completed'
                ];
            });

        // Get recent consultations with single query
        $recentConsultations = Consultation::with(['patient:id,nom,prenom'])
            ->where('created_at', '>=', $sevenDaysAgo)
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($consultation) {
                return [
                    'id' => $consultation->id,
                    'patient_name' => $consultation->patient 
                        ? ($consultation->patient->nom . ' ' . $consultation->patient->prenom)
                        : 'Patient inconnu',
                    'doctor_name' => 'Dr. ' . ($consultation->doctor_id ?? 'Non assigné'),
                    'date' => $consultation->created_at->format('Y-m-d'),
                    'time' => $consultation->created_at->format('H:i'),
                    'reason' => $consultation->motif ?? 'Consultation générale',
                    'status' => $consultation->statut ?? 'completed',
                    'payment_status' => $consultation->payment_status ?? 'paid',
                    'consultation_fee' => $consultation->consultation_fee ?? 0
                ];
            });

        // Get upcoming appointments
        $upcomingAppointments = Appointment::with(['patient:id,nom,prenom'])
            ->where('appointment_date', '>', $today)
            ->where('appointment_date', '<=', Carbon::now()->addDays(7))
            ->orderBy('appointment_date')
            ->take(5)
            ->get()
            ->map(function ($appointment) {
                return [
                    'id' => $appointment->id,
                    'patient_name' => $appointment->patient 
                        ? ($appointment->patient->nom . ' ' . $appointment->patient->prenom)
                        : 'Patient inconnu',
                    'doctor_name' => 'Dr. ' . ($appointment->doctor_id ?? 'Non assigné'),
                    'date' => $appointment->appointment_date,
                    'time' => $appointment->appointment_time ?? '00:00',
                    'type' => 'Rendez-vous'
                ];
            });

        return [
            'today_consultations' => $todayConsultations,
            'recent_consultations' => $recentConsultations,
            'upcoming_appointments' => $upcomingAppointments,
        ];
    }

    /**
     * Get empty stats structure for error cases
     */
    private function getEmptyStats(): array
    {
        return [
            'patients_count' => 0,
            'patients_hommes' => 0,
            'patients_femmes' => 0,
            'patients_today' => 0,
            'patients_actifs' => 0,
            'doctors_count' => 0,
            'doctors_actifs' => 0,
            'doctors_disponibles_aujourdhui' => 0,
            'consultations_count' => 0,
            'consultations_today' => 0,
            'completed_consultations' => 0,
            'pending_consultations' => 0,
            'cancelled_consultations' => 0,
            'paid_consultations' => 0,
            'unpaid_consultations' => 0,
            'pending_payments' => 0,
            'total_revenue' => 0,
            'monthly_revenue' => 0,
            'average_consultation_fee' => 0,
            'registre_pf_count' => 0,
            'registre_pf_today' => 0,
            'rdv_aujourdhui' => 0,
            'rdv_avenir' => 0,
            'rdv_en_retard' => 0,
            'today_consultations' => [],
            'recent_consultations' => [],
            'upcoming_appointments' => [],
        ];
    }

    /**
     * Clear dashboard cache
     */
    public function clearCache(): JsonResponse
    {
        try {
            $pattern = self::CACHE_KEY_PREFIX . '*';
            $cleared = Cache::forget($pattern);
            
            return response()->json([
                'success' => true,
                'message' => 'Cache du tableau de bord vidé avec succès',
                'cleared_keys' => $cleared
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du vidage du cache: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get monthly statistics for charts
     */
    public function monthlyStats(): JsonResponse
    {
        try {
            $cacheKey = 'dashboard_monthly_stats_' . date('Y-m');
            
            $stats = Cache::remember($cacheKey, 60 * 60, function () {
                    return Consultation::selectRaw('
                        DATE_FORMAT(created_at, "%Y-%m") as month,
                        COUNT(*) as consultations_count,
                        SUM(CASE WHEN statut_paiement = "paye" THEN montant ELSE 0 END) as revenue
                    ')
                ->where('created_at', '>=', Carbon::now()->subMonths(12))
                ->groupBy('month')
                ->orderBy('month')
                ->get();
            });

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques mensuelles: ' . $e->getMessage()
            ], 500);
        }
    }
}
