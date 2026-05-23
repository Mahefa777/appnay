<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Appointment;
use App\Models\Consultation;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DoctorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Doctor::with(['appointments', 'consultations']);

        // Filter by specialty
        if ($request->filled('specialty')) {
            $query->where('specialty', 'like', '%' . $request->specialty . '%');
        }

        // Filter by availability
        if ($request->filled('available_today')) {
            $query->whereJsonContains('availability->days', now()->format('l'));
        }

        // Search by name or email
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('specialty', 'like', "%{$search}%");
            });
        }

        $doctors = $query->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => $doctors
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'specialty' => 'required|string|max:255',
            'email' => 'required|email|unique:doctors',
            'phone' => 'required|string|max:20',
            'license_number' => 'nullable|string|unique:doctors',
            'availability' => 'nullable|array',
            'availability.days' => 'nullable|array',
            'availability.start_time' => 'nullable|string',
            'availability.end_time' => 'nullable|string',
            'availability.max_appointments' => 'nullable|integer|min:1',
            'consultation_fee' => 'nullable|numeric|min:0',
            'address' => 'nullable|string',
            'gender' => 'nullable|in:male,female,other',
            'status' => 'nullable|in:active,inactive,on_leave',
        ]);

        $doctor = Doctor::create($validated);

        return response()->json([
            'success' => true,
            'data' => $doctor,
            'message' => 'Docteur créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $doctor = Doctor::with([
            'appointments' => function ($query) {
                $query->where('date', '>=', now())->orderBy('date');
            },
            'consultations' => function ($query) {
                $query->orderBy('date', 'desc')->take(10);
            }
        ])->findOrFail($id);

        // Add computed availability
        $doctor->is_available_today = $this->isAvailableToday($doctor);
        $doctor->today_appointments = $this->getTodayAppointments($doctor->id);
        $doctor->upcoming_appointments = $this->getUpcomingAppointments($doctor->id);

        return response()->json([
            'success' => true,
            'data' => $doctor
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $doctor = Doctor::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'specialty' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:doctors,email,' . $id,
            'phone' => 'sometimes|string|max:20',
            'license_number' => 'nullable|string|unique:doctors,license_number,' . $id,
            'availability' => 'nullable|array',
            'availability.days' => 'nullable|array',
            'availability.start_time' => 'nullable|string',
            'availability.end_time' => 'nullable|string',
            'availability.max_appointments' => 'nullable|integer|min:1',
            'consultation_fee' => 'nullable|numeric|min:0',
            'address' => 'nullable|string',
            'gender' => 'nullable|in:male,female,other',
            'status' => 'nullable|in:active,inactive,on_leave',
        ]);

        $doctor->update($validated);

        return response()->json([
            'success' => true,
            'data' => $doctor,
            'message' => 'Docteur mis à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $doctor = Doctor::findOrFail($id);
        
        // Check if doctor has appointments
        if ($doctor->appointments()->where('date', '>=', now())->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Impossible de supprimer un médecin avec des rendez-vous à venir'
            ], 422);
        }

        $doctor->delete();

        return response()->json([
            'success' => true,
            'message' => 'Docteur supprimé avec succès'
        ]);
    }

    /**
     * Get doctor's availability for a specific date
     */
    public function availability(Request $request, $id): JsonResponse
    {
        $doctor = Doctor::findOrFail($id);
        $date = $request->get('date', now()->format('Y-m-d'));
        
        $dayOfWeek = Carbon::parse($date)->format('l');
        $isAvailable = $this->isAvailableOnDate($doctor, $date);
        
        $availableSlots = [];
        if ($isAvailable && $doctor->availability) {
            $availableSlots = $this->generateAvailableSlots($doctor, $date);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'doctor_id' => $id,
                'date' => $date,
                'day_of_week' => $dayOfWeek,
                'is_available' => $isAvailable,
                'availability' => $doctor->availability,
                'available_slots' => $availableSlots,
                'booked_appointments' => $this->getBookedAppointments($id, $date)
            ]
        ]);
    }

    /**
     * Get doctor's schedule for a week
     */
    public function weeklySchedule(Request $request, $id): JsonResponse
    {
        $doctor = Doctor::findOrFail($id);
        $startDate = $request->get('start_date', now()->startOfWeek()->format('Y-m-d'));
        
        $schedule = [];
        for ($i = 0; $i < 7; $i++) {
            $date = Carbon::parse($startDate)->addDays($i);
            $daySchedule = [
                'date' => $date->format('Y-m-d'),
                'day_of_week' => $date->format('l'),
                'is_available' => $this->isAvailableOnDate($doctor, $date),
                'available_slots' => [],
                'booked_count' => 0
            ];
            
            if ($daySchedule['is_available']) {
                $daySchedule['available_slots'] = $this->generateAvailableSlots($doctor, $date);
                $daySchedule['booked_count'] = $this->getBookedAppointments($id, $date)->count();
            }
            
            $schedule[] = $daySchedule;
        }

        return response()->json([
            'success' => true,
            'data' => [
                'doctor' => $doctor,
                'week_start' => $startDate,
                'schedule' => $schedule
            ]
        ]);
    }

    /**
     * Get doctor statistics
     */
    public function statistics($id): JsonResponse
    {
        $doctor = Doctor::findOrFail($id);
        
        $stats = [
            'total_appointments' => $doctor->appointments()->count(),
            'upcoming_appointments' => $doctor->appointments()->where('date', '>=', now())->count(),
            'completed_appointments' => $doctor->appointments()->where('date', '<', now())->count(),
            'total_consultations' => $doctor->consultations()->count(),
            'consultations_this_month' => $doctor->consultations()
                ->whereMonth('date', now()->month)
                ->whereYear('date', now()->year)
                ->count(),
            'total_revenue' => $doctor->consultations()
                ->where('payment_status', 'paid')
                ->sum('consultation_fee'),
            'average_rating' => 4.5, // Placeholder for future rating system
            'cancellation_rate' => $this->calculateCancellationRate($id),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Update doctor availability
     */
    public function updateAvailability(Request $request, $id): JsonResponse
    {
        $doctor = Doctor::findOrFail($id);

        $validated = $request->validate([
            'availability' => 'required|array',
            'availability.days' => 'required|array',
            'availability.start_time' => 'required|string',
            'availability.end_time' => 'required|string',
            'availability.max_appointments' => 'required|integer|min:1',
            'availability.break_start' => 'nullable|string',
            'availability.break_end' => 'nullable|string',
        ]);

        $doctor->update(['availability' => $validated['availability']]);

        return response()->json([
            'success' => true,
            'data' => $doctor,
            'message' => 'Disponibilités mises à jour avec succès'
        ]);
    }

    // Helper methods
    private function isAvailableToday($doctor): bool
    {
        return $this->isAvailableOnDate($doctor, now());
    }

    private function isAvailableOnDate($doctor, $date): bool
    {
        if (!$doctor->availability || !isset($doctor->availability['days'])) {
            return false;
        }

        $dayOfWeek = Carbon::parse($date)->format('l');
        return in_array($dayOfWeek, $doctor->availability['days']);
    }

    private function getTodayAppointments($doctorId)
    {
        return Appointment::where('doctor_id', $doctorId)
            ->whereDate('date', now())
            ->orderBy('time')
            ->get();
    }

    private function getUpcomingAppointments($doctorId)
    {
        return Appointment::where('doctor_id', $doctorId)
            ->where('date', '>', now())
            ->orderBy('date')
            ->take(10)
            ->get();
    }

    private function generateAvailableSlots($doctor, $date)
    {
        if (!$doctor->availability) return [];

        $startTime = Carbon::parse($date . ' ' . $doctor->availability['start_time']);
        $endTime = Carbon::parse($date . ' ' . $doctor->availability['end_time']);
        $maxAppointments = $doctor->availability['max_appointments'] ?? 1;
        $slotDuration = 30; // 30 minutes slots

        $slots = [];
        $currentTime = $startTime->copy();

        while ($currentTime < $endTime) {
            $slots[] = [
                'time' => $currentTime->format('H:i'),
                'available' => true,
                'max_appointments' => $maxAppointments
            ];
            $currentTime->addMinutes($slotDuration);
        }

        return $slots;
    }

    private function getBookedAppointments($doctorId, $date)
    {
        return Appointment::where('doctor_id', $doctorId)
            ->whereDate('date', $date)
            ->orderBy('time')
            ->get();
    }

    private function calculateCancellationRate($doctorId): float
    {
        $total = Appointment::where('doctor_id', $doctorId)->count();
        if ($total === 0) return 0;

        $cancelled = Appointment::where('doctor_id', $doctorId)
            ->where('status', 'cancelled')
            ->count();

        return round(($cancelled / $total) * 100, 2);
    }
}
