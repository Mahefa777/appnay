<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use App\Models\SubscriptionPlan;
use App\Models\SubscriptionUpgradeRequest;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class SubscriptionUpgradeRequestController extends Controller
{
    /**
     * Résout l'établissement associé à la requête (via token personnel, token établissement, header ou auth user)
     */
    private function resolveEtablissement(Request $request): ?Etablissement
    {
        // 1. Via header X-Etablissement-Id
        $etabId = $request->header('X-Etablissement-Id') ?? $request->get('etablissement_id');
        if ($etabId) {
            $etab = Etablissement::where('id', $etabId)->where('is_active', true)->first();
            if ($etab) return $etab;
        }

        // 2. Via header X-Etablissement-Token, X-Personnel-Token ou Bearer Token
        $token = $request->header('X-Etablissement-Token') ?? $request->header('X-Personnel-Token') ?? $request->bearerToken();
        if ($token) {
            $etab = Etablissement::where('token_permanent', $token)
                ->orWhere('api_token', $token)
                ->where('is_active', true)
                ->first();
            if ($etab) return $etab;

            $personnel = \App\Models\Personnel::where('api_token', $token)->where('is_active', true)->first();
            if ($personnel && $personnel->etablissement_id) {
                return Etablissement::where('id', $personnel->etablissement_id)->where('is_active', true)->first();
            }
        }

        // 3. Via user authentifié (Personnel ou Etablissement)
        $user = auth()->user() ?? $request->user();
        if ($user) {
            if ($user instanceof Etablissement) {
                return $user;
            }
            if ($user instanceof \App\Models\Personnel && $user->etablissement_id) {
                return Etablissement::where('id', $user->etablissement_id)->where('is_active', true)->first();
            }
            if (!empty($user->etablissement_id)) {
                $etab = Etablissement::where('id', $user->etablissement_id)->where('is_active', true)->first();
                if ($etab) return $etab;
            }
            if (method_exists($user, 'etablissement') && $user->etablissement) {
                return $user->etablissement;
            }
        }

        return null;
    }

    // ── Soumettre une demande d'upgrade (personnel de l'établissement) ──
    public function store(Request $request): JsonResponse
    {
        $etablissement = $this->resolveEtablissement($request);

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun établissement associé',
                'code' => 'NO_ETABLISSEMENT',
            ], 403);
        }

        $validated = $request->validate([
            'requested_plan_id' => 'required|exists:subscription_plans,id',
            'message' => 'nullable|string|max:2000',
        ]);

        $requestedPlan = SubscriptionPlan::where('id', $validated['requested_plan_id'])
            ->where('is_active', true)
            ->first();

        if (!$requestedPlan) {
            return response()->json([
                'success' => false,
                'message' => 'Ce plan n\'est pas disponible.',
            ], 422);
        }

        $subscription = $etablissement->activeSubscription;
        $currentPlan = $subscription?->plan;

        if (!$currentPlan) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun abonnement actif. Contactez l\'administrateur.',
                'code' => 'NO_SUBSCRIPTION',
            ], 422);
        }

        if ($currentPlan->id === $requestedPlan->id) {
            return response()->json([
                'success' => false,
                'message' => 'Vous êtes déjà abonné à ce plan.',
            ], 422);
        }

        if ($this->planRank($requestedPlan) <= $this->planRank($currentPlan)) {
            return response()->json([
                'success' => false,
                'message' => 'Le plan choisi doit être supérieur à votre plan actuel.',
            ], 422);
        }

        $pending = SubscriptionUpgradeRequest::where('etablissement_id', $etablissement->id)
            ->where('status', SubscriptionUpgradeRequest::STATUS_PENDING)
            ->exists();

        if ($pending) {
            return response()->json([
                'success' => false,
                'message' => 'Vous avez déjà une demande d\'upgrade en attente. Un administrateur vous répondra sous 24h.',
                'code' => 'REQUEST_ALREADY_PENDING',
            ], 409);
        }

        $upgradeRequest = SubscriptionUpgradeRequest::create([
            'etablissement_id' => $etablissement->id,
            'current_plan_id' => $currentPlan->id,
            'requested_plan_id' => $requestedPlan->id,
            'status' => SubscriptionUpgradeRequest::STATUS_PENDING,
            'message' => $validated['message'] ?? null,
        ]);

        // Notifier le SuperAdmin si activé dans les paramètres
        try {
            $settings = \App\Models\SuperadminSetting::getSettings();
            if ($settings->notifier_demande_upgrade && !empty($settings->notification_email_admin)) {
                \Illuminate\Support\Facades\Log::info("Notification SuperAdmin: Demande d'upgrade pour '{$etablissement->nom}' vers {$requestedPlan->display_name}");
                if (filter_var($settings->notification_email_admin, FILTER_VALIDATE_EMAIL)) {
                    \Illuminate\Support\Facades\Mail::raw(
                        "Bonjour,\n\nUne nouvelle demande de mise à niveau d'abonnement a été reçue :\n\n" .
                        "- Établissement : {$etablissement->nom}\n" .
                        "- Plan actuel : {$currentPlan->display_name}\n" .
                        "- Plan demandé : {$requestedPlan->display_name}\n" .
                        "- Message : " . ($validated['message'] ?? 'Aucun message') . "\n" .
                        "- Date : " . now()->format('d/m/Y H:i') . "\n\n" .
                        "Rendez-vous sur votre console SuperAdmin pour répondre à cette demande.",
                        function ($m) use ($settings, $etablissement) {
                            $m->to($settings->notification_email_admin)
                              ->subject("[Salama] Demande d'upgrade - {$etablissement->nom}");
                        }
                    );
                }
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Notification email upgrade échouée : " . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Votre demande d\'upgrade a été envoyée. Un administrateur vous répondra sous 24h.',
            'data' => $upgradeRequest->load(['currentPlan', 'requestedPlan']),
        ], 201);
    }

    // ── Historique des demandes de l'établissement connecté ──
    public function myRequests(Request $request): JsonResponse
    {
        $etablissement = $this->resolveEtablissement($request);

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun établissement associé',
                'code' => 'NO_ETABLISSEMENT',
            ], 403);
        }

        $requests = SubscriptionUpgradeRequest::where('etablissement_id', $etablissement->id)
            ->with(['currentPlan', 'requestedPlan', 'responder'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $requests,
        ]);
    }

    // ── Liste (Super Admin) ──
    public function index(Request $request): JsonResponse
    {
        $query = SubscriptionUpgradeRequest::query()
            ->with(['etablissement', 'currentPlan', 'requestedPlan', 'responder'])
            ->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('etablissement', function ($q) use ($search) {
                $q->where('nom', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%")
                  ->orWhere('code_etablissement', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('requested_plan_id')) {
            $query->where('requested_plan_id', $request->requested_plan_id);
        }

        $perPage = $request->get('per_page', 15);
        $data = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    // ── Détail (Super Admin) ──
    public function show($id): JsonResponse
    {
        $upgradeRequest = SubscriptionUpgradeRequest::with(['etablissement', 'currentPlan', 'requestedPlan', 'responder'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $upgradeRequest,
        ]);
    }

    // ── Répondre à une demande (Super Admin) ──
    public function respond(Request $request, $id): JsonResponse
    {
        $upgradeRequest = SubscriptionUpgradeRequest::with(['etablissement'])
            ->findOrFail($id);

        if ($upgradeRequest->status !== SubscriptionUpgradeRequest::STATUS_PENDING) {
            return response()->json([
                'success' => false,
                'message' => 'Cette demande a déjà été traitée.',
            ], 422);
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_notes' => 'nullable|string|max:2000',
        ]);

        if ($validated['status'] === 'approved') {
            $this->applyUpgrade($upgradeRequest);
        }

        $responder = auth()->user() ?? $request->user();
        $upgradeRequest->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? null,
            'responded_by' => $responder instanceof User ? $responder->id : null,
            'responded_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => $validated['status'] === 'approved'
                ? 'Demande approuvée : l\'établissement a été basculé vers le plan demandé.'
                : 'Demande rejetée.',
            'data' => $upgradeRequest->fresh()->load(['etablissement', 'currentPlan', 'requestedPlan', 'responder']),
        ]);
    }

    // ── Applique le changement de plan lors d'une approbation ──
    private function applyUpgrade(SubscriptionUpgradeRequest $upgradeRequest): void
    {
        $etablissement = $upgradeRequest->etablissement;
        $plan = SubscriptionPlan::findOrFail($upgradeRequest->requested_plan_id);

        $now = Carbon::now();
        // Réutiliser l'abonnement existant de l'établissement pour éviter les doublons
        $sub = \App\Models\Subscription::where('etablissement_id', $etablissement->id)->latest('id')->first();

        if ($sub) {
            $sub->update([
                'subscription_plan_id' => $plan->id,
                'status'               => 'active',
                'billing_cycle'        => 'monthly',
                'starts_at'            => $now,
                'trial_ends_at'        => null,
                'ends_at'              => (clone $now)->addMonth(),
                'cancelled_at'         => null,
                'auto_renew'           => true,
            ]);
            $newSub = $sub;

            // Supprimer les doublons obsolètes éventuels
            \App\Models\Subscription::where('etablissement_id', $etablissement->id)
                ->where('id', '!=', $sub->id)
                ->delete();
        } else {
            $newSub = \App\Models\Subscription::create([
                'etablissement_id'     => $etablissement->id,
                'subscription_plan_id' => $plan->id,
                'status'               => 'active',
                'billing_cycle'        => 'monthly',
                'starts_at'            => $now,
                'trial_ends_at'        => null,
                'ends_at'              => (clone $now)->addMonth(),
                'auto_renew'           => true,
            ]);
        }

        $etablissement->update([
            'current_subscription_id' => $newSub->id,
            'subscription_status'     => 'active',
            'trial_ends_at'           => null,
        ]);
    }

    // ── Rang d'un plan (sort_order puis prix, puis id) ──
    private function planRank(SubscriptionPlan $plan): int
    {
        $ranked = SubscriptionPlan::where('is_active', true)
            ->get()
            ->sort(function ($a, $b) {
                return [$a->sort_order, $a->price_monthly, $a->id] <=> [$b->sort_order, $b->price_monthly, $b->id];
            })
            ->values();

        $index = $ranked->search(function ($p) use ($plan) {
            return $p->id === $plan->id;
        });

        return $index === false ? 0 : $index;
    }
}
