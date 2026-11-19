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
        // 1 seul abonnement par établissement : récupérer l'abonnement le plus récent/courant par établissement
        $latestSubscriptionIds = Subscription::selectRaw('MAX(id) as id')
            ->groupBy('etablissement_id')
            ->pluck('id');

        $query = Subscription::with(['etablissement', 'plan'])
            ->whereIn('id', $latestSubscriptionIds);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('etablissement_id')) {
            $query->where('etablissement_id', $request->etablissement_id);
        }

        if ($request->filled('subscription_plan_id')) {
            $query->where('subscription_plan_id', $request->subscription_plan_id);
        }

        if ($request->filled('billing_cycle')) {
            $query->where('billing_cycle', $request->billing_cycle);
        }

        if ($request->filled('date_debut')) {
            $query->where('starts_at', '>=', Carbon::parse($request->date_debut)->startOfDay());
        }
        if ($request->filled('date_fin')) {
            $query->where('starts_at', '<=', Carbon::parse($request->date_fin)->endOfDay());
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->whereHas('etablissement', function ($etabQ) use ($s) {
                    $etabQ->where('nom', 'like', "%{$s}%")
                          ->orWhere('email', 'like', "%{$s}%")
                          ->orWhere('telephone', 'like', "%{$s}%")
                          ->orWhere('ville', 'like', "%{$s}%")
                          ->orWhere('code_etablissement', 'like', "%{$s}%");
                })->orWhereHas('plan', function ($planQ) use ($s) {
                    $planQ->where('display_name', 'like', "%{$s}%")
                          ->orWhere('name', 'like', "%{$s}%");
                });
            });
        }

        $sortBy = $request->input('sort_by', 'created_at');
        $sortOrder = strtolower($request->input('sort_order', 'desc')) === 'asc' ? 'asc' : 'desc';

        if (in_array($sortBy, ['status', 'billing_cycle', 'starts_at', 'ends_at', 'created_at'])) {
            $query->orderBy($sortBy, $sortOrder);
        } else {
            $query->latest('created_at');
        }

        // Compteurs rapides basés sur les abonnements uniques actuels (1 par établissement)
        $counts = [
            'total'     => Subscription::whereIn('id', $latestSubscriptionIds)->count(),
            'active'    => Subscription::whereIn('id', $latestSubscriptionIds)->where('status', 'active')->count(),
            'trial'     => Subscription::whereIn('id', $latestSubscriptionIds)->where('status', 'trial')->count(),
            'past_due'  => Subscription::whereIn('id', $latestSubscriptionIds)->where('status', 'past_due')->count(),
            'expired'   => Subscription::whereIn('id', $latestSubscriptionIds)->where('status', 'expired')->count(),
            'cancelled' => Subscription::whereIn('id', $latestSubscriptionIds)->where('status', 'cancelled')->count(),
        ];

        $perPage = min((int) ($request->per_page ?? 10), 10);
        if ($perPage < 1) $perPage = 10;

        $subscriptions = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $subscriptions,
            'counts'  => $counts,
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

        $status = $validated['status'] ?? 'active';
        $now = Carbon::now();
        $trialEndsAt = $status === 'trial' ? (clone $now)->addDays($plan->trial_days ?: 14) : null;
        $endsAt = $status === 'trial'
            ? $trialEndsAt
            : ($validated['billing_cycle'] === 'yearly' ? (clone $now)->addYear() : (clone $now)->addMonth());

        // Réutiliser l'abonnement existant de l'établissement s'il existe pour conserver 1 seul abonnement
        $subscription = Subscription::where('etablissement_id', $etablissement->id)->latest('id')->first();

        if ($subscription) {
            $subscription->update([
                'subscription_plan_id' => $validated['subscription_plan_id'],
                'status' => $status,
                'billing_cycle' => $validated['billing_cycle'],
                'starts_at' => $now,
                'trial_ends_at' => $trialEndsAt,
                'ends_at' => $endsAt,
                'cancelled_at' => null,
                'auto_renew' => true,
            ]);

            // Nettoyer les doublons obsolètes éventuels
            Subscription::where('etablissement_id', $etablissement->id)
                ->where('id', '!=', $subscription->id)
                ->delete();
        } else {
            $subscription = Subscription::create([
                'etablissement_id' => $validated['etablissement_id'],
                'subscription_plan_id' => $validated['subscription_plan_id'],
                'status' => $status,
                'billing_cycle' => $validated['billing_cycle'],
                'starts_at' => $now,
                'trial_ends_at' => $trialEndsAt,
                'ends_at' => $endsAt,
                'auto_renew' => true,
            ]);
        }

        // Mettre à jour l'établissement
        $etablissement->update([
            'current_subscription_id' => $subscription->id,
            'subscription_status' => $subscription->status,
            'trial_ends_at' => $subscription->trial_ends_at,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Plan {$plan->display_name} assigné à {$etablissement->nom}",
            'data' => $subscription->load(['etablissement', 'plan']),
        ], 200);
    }

    public function changePlan(Request $request, $id)
    {
        $subscription = Subscription::findOrFail($id);

        $validated = $request->validate([
            'subscription_plan_id' => 'required|exists:subscription_plans,id',
        ]);

        $oldPlan = $subscription->plan->display_name;
        $newPlan = SubscriptionPlan::findOrFail($validated['subscription_plan_id']);

        $updates = [
            'subscription_plan_id' => $validated['subscription_plan_id'],
        ];

        // Si l'abonnement était expiré ou annulé, on le réactive avec une nouvelle période
        if (in_array($subscription->status, ['cancelled', 'expired']) || $subscription->isExpired()) {
            $now = Carbon::now();
            $updates['status'] = 'active';
            $updates['cancelled_at'] = null;
            $updates['starts_at'] = $now;
            $updates['ends_at'] = ($subscription->billing_cycle === 'yearly')
                ? (clone $now)->addYear()
                : (clone $now)->addMonth();
        }

        $subscription->update($updates);

        // Mettre à jour l'établissement
        $subscription->etablissement->update([
            'current_subscription_id' => $subscription->id,
            'subscription_status'     => $subscription->status,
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

        return response()->json([
            'success' => true,
            'message' => 'Abonnement renouvelé avec succès',
            'data' => $subscription->fresh()->load(['etablissement', 'plan']),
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

        // 1. Chercher l'abonnement actif résolu
        $subscription = $etablissement->getResolvedActiveSubscription();

        // 2. Sinon chercher le dernier abonnement existant
        if (!$subscription) {
            $subscription = $etablissement->getResolvedLatestSubscription();
        }

        if (!$subscription) {
            return response()->json([
                'success' => true,
                'data' => null,
                'message' => 'Aucun abonnement pour cet établissement',
            ]);
        }

        // Load relations
        $subscription->loadMissing(['plan.moduleAccesses' => function ($q) {
            $q->orderBy('sort_order', 'asc');
        }]);

        // Modules activés dans le plan
        $alwaysAvailable = ModuleAccess::getAlwaysAvailableModules();
        $enabledPlanModules = $subscription->plan && $subscription->plan->moduleAccesses
            ? $subscription->plan->moduleAccesses->where('is_enabled', true)->pluck('module_key')->toArray()
            : [];
        $activeModules = array_values(array_unique(array_merge($alwaysAvailable, $enabledPlanModules)));

        $subscription->usage_summary = $this->getUsageSummary($subscription);
        $subscription->active_modules = $activeModules;

        $expiryDate = $subscription->status === 'trial'
            ? ($subscription->trial_ends_at ?? $subscription->ends_at)
            : $subscription->ends_at;

        $daysLeft = null;
        if ($expiryDate && $expiryDate->isFuture()) {
            $daysLeft = max(0, (int) ceil(\Carbon\Carbon::now()->floatDiffInDays($expiryDate, false)));
        } elseif ($expiryDate) {
            $daysLeft = 0;
        }

        $subscription->days_left = $daysLeft;
        $subscription->is_expiring_soon = ($daysLeft !== null && $daysLeft <= 7 && !$subscription->isExpired());
        $subscription->is_expired = $subscription->isExpired();

        return response()->json([
            'success' => true,
            'data' => $subscription,
        ]);
    }

    public function mySubscription(Request $request)
    {
        // Récupérer l'établissement via le token ou l'ID
        $token = $request->header('X-Personnel-Token')
            ?? $request->header('X-Etablissement-Token')
            ?? $request->bearerToken();
        $etablissementId = $request->header('X-Etablissement-Id');
        
        $etablissement = null;
        
        if ($token) {
            $personnel = \App\Models\Personnel::where('api_token', $token)
                ->where('is_active', true)
                ->first();
            if ($personnel && $personnel->etablissement_id) {
                $etablissement = \App\Models\Etablissement::where('id', $personnel->etablissement_id)
                    ->where('is_active', true)->first();
            }

            if (!$etablissement) {
                $query = \App\Models\Etablissement::where('token_permanent', $token);
                if (\Illuminate\Support\Facades\Schema::hasColumn('etablissements', 'api_token')) {
                    $query->orWhere('api_token', $token);
                }
                $etablissement = $query->where('is_active', true)->first();
            }
        }
        
        if (!$etablissement && $etablissementId) {
            $etablissement = \App\Models\Etablissement::where('id', $etablissementId)
                ->where('is_active', true)
                ->first();
        }

        if (!$etablissement) {
            $user = auth()->user() ?? $request->user();
            if ($user instanceof \App\Models\Etablissement) {
                $etablissement = $user;
            } elseif ($user && !empty($user->etablissement_id)) {
                $etablissement = \App\Models\Etablissement::where('id', $user->etablissement_id)
                    ->where('is_active', true)->first();
            }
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