<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\ModuleAccess;
use App\Models\Etablissement;
use Carbon\Carbon;

class AdminSubscriptionController extends Controller
{
    // ===== PLAN MANAGEMENT =====

    public function indexPlans()
    {
        $plans = SubscriptionPlan::with(['moduleAccesses' => function ($q) {
            $q->orderBy('sort_order');
        }])
        ->where('is_active', true)
        ->orderBy('sort_order')
        ->get()
        ->map(function ($plan) {
            $plan->enabled_modules = $plan->moduleAccesses->where('is_enabled', true)->values();
            $plan->disabled_modules = $plan->moduleAccesses->where('is_enabled', false)->values();
            return $plan;
        });

        return response()->json([
            'success' => true,
            'data' => $plans,
        ]);
    }

    public function showPlan($id)
    {
        $plan = SubscriptionPlan::with('moduleAccesses')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $plan,
        ]);
    }

    public function storePlan(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:subscription_plans,name',
            'display_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price_monthly' => 'required|numeric|min:0',
            'price_yearly' => 'required|numeric|min:0',
            'trial_days' => 'required|integer|min:0|max:365',
            'is_active' => 'boolean',
            'is_popular' => 'boolean',
            'sort_order' => 'integer|min:0',
            'limits' => 'nullable|array',
            'limits.max_patients' => 'nullable|integer|min:0',
            'limits.max_staff' => 'nullable|integer|min:0',
            'limits.max_locations' => 'nullable|integer|min:0',
            'limits.max_storage_mb' => 'nullable|integer|min:0',
        ]);

        $plan = SubscriptionPlan::create($validated);

        $allModules = ModuleAccess::getModuleDefinitions();
        $sortOrder = 1;
        foreach ($allModules as $key => $def) {
            ModuleAccess::create([
                'subscription_plan_id' => $plan->id,
                'module_key' => $key,
                'module_name' => $def['name'],
                'description' => $def['description'],
                'is_enabled' => $def['core'] ?? false,
                'is_core' => $def['core'] ?? false,
                'sort_order' => $sortOrder++,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Plan créé avec succès',
            'data' => $plan->load('moduleAccesses'),
        ], 201);
    }

    public function updatePlan(Request $request, $id)
    {
        $plan = SubscriptionPlan::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255|unique:subscription_plans,name,' . $id,
            'display_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'price_monthly' => 'sometimes|numeric|min:0',
            'price_yearly' => 'sometimes|numeric|min:0',
            'trial_days' => 'sometimes|integer|min:0|max:365',
            'is_active' => 'boolean',
            'is_popular' => 'boolean',
            'sort_order' => 'integer|min:0',
            'limits' => 'nullable|array',
            'limits.max_patients' => 'nullable|integer|min:0',
            'limits.max_staff' => 'nullable|integer|min:0',
            'limits.max_locations' => 'nullable|integer|min:0',
            'limits.max_storage_mb' => 'nullable|integer|min:0',
        ]);

        $plan->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Plan mis à jour',
            'data' => $plan->fresh()->load('moduleAccesses'),
        ]);
    }

    public function togglePlanModule(Request $request, $planId, $moduleId)
    {
        $module = ModuleAccess::where('subscription_plan_id', $planId)
            ->findOrFail($moduleId);

        $module->update([
            'is_enabled' => !$module->is_enabled,
        ]);

        return response()->json([
            'success' => true,
            'message' => $module->is_enabled ? 'Module activé' : 'Module désactivé',
            'data' => $module,
        ]);
    }

    // ===== SUBSCRIPTION MANAGEMENT =====

    public function index(Request $request)
    {
        $query = Subscription::with(['etablissement', 'plan'])
            ->latest();

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->etablissement_id) {
            $query->where('etablissement_id', $request->etablissement_id);
        }

        if ($request->filled('subscription_plan_id')) {
            $query->where('subscription_plan_id', $request->subscription_plan_id);
        }

        if ($request->filled('billing_cycle')) {
            $query->where('billing_cycle', $request->billing_cycle);
        }

        if ($request->filled('date_debut') && $request->filled('date_fin')) {
            $query->whereBetween('starts_at', [
                Carbon::parse($request->date_debut)->startOfDay(),
                Carbon::parse($request->date_fin)->endOfDay(),
            ]);
        }

        if ($request->filled('created_debut') && $request->filled('created_fin')) {
            $query->whereBetween('created_at', [
                Carbon::parse($request->created_debut)->startOfDay(),
                Carbon::parse($request->created_fin)->endOfDay(),
            ]);
        }

        if ($request->search) {
            $query->whereHas('etablissement', function ($q) use ($request) {
                $q->where('nom', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%")
                  ->orWhere('code_etablissement', 'like', "%{$request->search}%");
            });
        }

        $subscriptions = $query->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $subscriptions,
        ]);
    }

    public function show($id)
    {
        $subscription = Subscription::with([
            'etablissement',
            'plan.moduleAccesses',
            'usageLogs' => function ($q) {
                $q->latest('period_start')->limit(12);
            }
        ])->findOrFail($id);

        $subscription->usage_summary = $this->getUsageSummary($subscription);

        return response()->json([
            'success' => true,
            'data' => $subscription,
        ]);
    }

    public function assignPlan(Request $request)
    {
        $validated = $request->validate([
            'etablissement_id' => 'required|exists:etablissements,id',
            'subscription_plan_id' => 'required|exists:subscription_plans,id',
            'billing_cycle' => 'required|in:monthly,yearly',
            'status' => 'sometimes|in:active,trial',
        ]);

        $plan = SubscriptionPlan::findOrFail($validated['subscription_plan_id']);
        $etablissement = Etablissement::findOrFail($validated['etablissement_id']);

        // Cancel any active subscription
        $current = $etablissement->activeSubscription;
        if ($current) {
            $current->update(['status' => 'cancelled', 'cancelled_at' => Carbon::now()]);
        }

        // Create new subscription
        $subscription = Subscription::create([
            'etablissement_id' => $validated['etablissement_id'],
            'subscription_plan_id' => $validated['subscription_plan_id'],
            'status' => $validated['status'] ?? 'active',
            'billing_cycle' => $validated['billing_cycle'],
            'starts_at' => Carbon::now(),
            'trial_ends_at' => Carbon::now()->addDays($plan->trial_days),
            'ends_at' => $validated['billing_cycle'] === 'monthly'
                ? Carbon::now()->addMonth()
                : Carbon::now()->addYear(),
        ]);

        // Update etablissement
        $etablissement->update([
            'current_subscription_id' => $subscription->id,
            'subscription_status' => $subscription->status,
            'trial_ends_at' => $subscription->trial_ends_at,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Plan {$plan->display_name} assigné à {$etablissement->nom}",
            'data' => $subscription->load(['etablissement', 'plan']),
        ], 201);
    }

    public function changePlan(Request $request, $id)
    {
        $subscription = Subscription::findOrFail($id);

        $validated = $request->validate([
            'subscription_plan_id' => 'required|exists:subscription_plans,id',
        ]);

        $oldPlan = $subscription->plan->display_name;
        $newPlan = SubscriptionPlan::findOrFail($validated['subscription_plan_id']);

        $subscription->update([
            'subscription_plan_id' => $validated['subscription_plan_id'],
        ]);

        return response()->json([
            'success' => true,
            'message' => "Plan changé de {$oldPlan} à {$newPlan->display_name}",
            'data' => $subscription->fresh()->load('plan'),
        ]);
    }

    public function cancelSubscription($id)
    {
        $subscription = Subscription::findOrFail($id);

        $subscription->cancel();

        $subscription->etablissement->update([
            'subscription_status' => 'cancelled',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Abonnement annulé',
            'data' => $subscription->fresh(),
        ]);
    }

    public function renewSubscription($id)
    {
        $subscription = Subscription::findOrFail($id);

        // Désactiver les autres abonnements actifs du même établissement
        Subscription::where('etablissement_id', $subscription->etablissement_id)
            ->where('id', '!=', $subscription->id)
            ->whereIn('status', ['trial', 'active'])
            ->update(['status' => 'cancelled', 'cancelled_at' => Carbon::now()]);

        $subscription->renew();

        // Mettre à jour l'établissement pour pointer vers l'abonnement renouvelé
        $subscription->etablissement->update([
            'current_subscription_id' => $subscription->id,
            'subscription_status' => 'active',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Abonnement renouvelé',
            'data' => $subscription->fresh()->load('etablissement'),
        ]);
    }

    public function getEtablissementSubscription($etablissementId)
    {
        $etablissement = Etablissement::find($etablissementId);
        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Établissement non trouvé',
            ], 404);
        }

        // 1. Priorité à l'abonnement pointé par current_subscription_id
        $subscription = null;
        if ($etablissement->current_subscription_id) {
            $subscription = Subscription::where('id', $etablissement->current_subscription_id)
                ->with(['plan.moduleAccesses' => function ($q) {
                    $q->orderBy('sort_order', 'asc');
                }])
                ->first();
        }

        // 2. Sinon dernier abonnement actif ou trial
        if (!$subscription || !in_array($subscription->status, ['trial', 'active'])) {
            $activeSub = Subscription::where('etablissement_id', $etablissementId)
                ->whereIn('status', ['trial', 'active'])
                ->with(['plan.moduleAccesses' => function ($q) {
                    $q->orderBy('sort_order', 'asc');
                }])
                ->latest('created_at')
                ->first();
            if ($activeSub) {
                $subscription = $activeSub;
            }
        }

        // 3. Sinon dernier abonnement quelconque
        if (!$subscription) {
            $subscription = Subscription::where('etablissement_id', $etablissementId)
                ->with(['plan.moduleAccesses' => function ($q) {
                    $q->orderBy('sort_order', 'asc');
                }])
                ->latest('created_at')
                ->first();
        }

        if (!$subscription) {
            return response()->json([
                'success' => true,
                'data' => null,
                'message' => 'Aucun abonnement pour cet établissement',
            ]);
        }

        // Modules activés dans le plan
        $alwaysAvailable = ModuleAccess::getAlwaysAvailableModules();
        $enabledPlanModules = $subscription->plan && $subscription->plan->moduleAccesses
            ? $subscription->plan->moduleAccesses->where('is_enabled', true)->pluck('module_key')->toArray()
            : [];
        $activeModules = array_values(array_unique(array_merge($alwaysAvailable, $enabledPlanModules)));

        $subscription->usage_summary = $this->getUsageSummary($subscription);
        $subscription->active_modules = $activeModules;

        return response()->json([
            'success' => true,
            'data' => $subscription,
        ]);
    }

    public function mySubscription(Request $request)
    {
        // Récupérer l'établissement via le token ou l'ID
        $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
        $etablissementId = $request->header('X-Etablissement-Id');
        
        $etablissement = null;
        
        // Essayer d'abord par ID (envoyé par le frontend)
        if ($etablissementId) {
            $etablissement = \App\Models\Etablissement::where('id', $etablissementId)
                ->where('is_active', true)
                ->first();
        }
        
        // Si pas trouvé par ID, essayer par token
        if (!$etablissement && $token) {
            $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                ->where('is_active', true)
                ->first();
        }

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Établissement non trouvé ou token invalide',
            ], 403);
        }

        return $this->getEtablissementSubscription($etablissement->id);
    }

    // ===== MODULE DEFINITIONS =====

    public function getModuleDefinitions()
    {
        return response()->json([
            'success' => true,
            'data' => ModuleAccess::getModuleDefinitions(),
        ]);
    }

    // ===== STATISTICS =====

    public function stats()
    {
        $totalPlans = SubscriptionPlan::count();
        $activeSubscriptions = Subscription::whereIn('status', ['active', 'trial'])->count();
        $trialSubscriptions = Subscription::where('status', 'trial')->count();
        $expiredSubscriptions = Subscription::where('status', 'expired')->count();

        $byPlan = SubscriptionPlan::withCount('subscriptions')
            ->orderBy('subscriptions_count', 'desc')
            ->get()
            ->map(function ($plan) {
                return [
                    'id' => $plan->id,
                    'name' => $plan->display_name,
                    'count' => $plan->subscriptions_count,
                    'revenue_monthly' => $plan->subscriptions_count * $plan->price_monthly,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'total_plans' => $totalPlans,
                'active_subscriptions' => $activeSubscriptions,
                'trial_subscriptions' => $trialSubscriptions,
                'expired_subscriptions' => $expiredSubscriptions,
                'by_plan' => $byPlan,
            ],
        ]);
    }

    // ===== HELPERS =====

    private function getUsageSummary(Subscription $subscription): array
    {
        $etablissementId = $subscription->etablissement_id;

        $patientsCurrent = \App\Models\Patient::where('etablissement_id', $etablissementId)->count();
        $patientsLimit = $subscription->getMaxPatients();
        $staffCurrent = \App\Models\Personnel::where('etablissement_id', $etablissementId)->count();
        $staffLimit = $subscription->getMaxStaff();
        $storageLimit = $subscription->getMaxStorageMb();

        return [
            'patients_count' => [
                'current' => $patientsCurrent,
                'limit' => $patientsLimit,
                'percentage' => $patientsLimit ? min(100, round(($patientsCurrent / $patientsLimit) * 100, 2)) : 0,
            ],
            'staff_count' => [
                'current' => $staffCurrent,
                'limit' => $staffLimit,
                'percentage' => $staffLimit ? min(100, round(($staffCurrent / $staffLimit) * 100, 2)) : 0,
            ],
            'storage_mb' => [
                'current' => 0,
                'limit' => $storageLimit,
                'percentage' => 0,
            ],
        ];
    }
}