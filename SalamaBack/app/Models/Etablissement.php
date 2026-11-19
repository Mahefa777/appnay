<?php
namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Etablissement extends Authenticatable
{
    use SoftDeletes;
    use HasApiTokens, Notifiable;

    protected $table = 'etablissements';

    protected $fillable = [
        'nom', 'email', 'password', 'telephone',
        'adresse', 'ville', 'logo', 'is_active',
        'premier_acces', 'token_permanent', 'code_etablissement',
        'current_subscription_id',
        'subscription_status',
        'trial_ends_at',
        'trial_days_used',
    ];

    protected $hidden = ['password', 'token_permanent'];

    protected $casts = [
        'is_active'     => 'boolean',
        'premier_acces' => 'boolean',
        'trial_ends_at' => 'datetime',
    ];

    public function subscription()
    {
        return $this->belongsTo(Subscription::class, 'current_subscription_id');
    }

    public function currentSubscription()
    {
        return $this->belongsTo(Subscription::class, 'current_subscription_id');
    }

    public function subscriptionPlan()
    {
        return $this->hasOneThrough(
            SubscriptionPlan::class,
            Subscription::class,
            'id',
            'id',
            'current_subscription_id',
            'subscription_plan_id'
        );
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class, 'etablissement_id');
    }

    public function activeSubscription()
    {
        return $this->hasOne(Subscription::class, 'etablissement_id')
            ->whereIn('status', ['trial', 'active'])
            ->latest('created_at');
    }

    /**
     * Résout de manière fiable et synchronisée l'abonnement actif réel de l'établissement.
     * S'assure que current_subscription_id et la base de données restent toujours cohérents.
     */
    public function getResolvedActiveSubscription(): ?Subscription
    {
        // 1. Priorité à current_subscription_id s'il pointe vers un abonnement actif et non expiré
        if ($this->current_subscription_id) {
            $sub = Subscription::with('plan.moduleAccesses')->find($this->current_subscription_id);
            if ($sub && in_array($sub->status, [Subscription::STATUS_TRIAL, Subscription::STATUS_ACTIVE]) && $sub->isActive()) {
                return $sub;
            }
        }

        // 2. Recherche du dernier abonnement actif/essai valide (non expiré)
        $candidates = $this->subscriptions()
            ->with('plan.moduleAccesses')
            ->whereIn('status', [Subscription::STATUS_TRIAL, Subscription::STATUS_ACTIVE])
            ->latest('created_at')
            ->get();

        foreach ($candidates as $candidate) {
            if ($candidate->isActive()) {
                if ($this->current_subscription_id !== $candidate->id) {
                    $this->updateQuietly([
                        'current_subscription_id' => $candidate->id,
                        'subscription_status'     => $candidate->status,
                    ]);
                }
                return $candidate;
            }
        }

        return null;
    }

    /**
     * Résout le dernier abonnement (actif ou expiré) pour calculer les droits de grâce et informations d'expiration.
     */
    public function getResolvedLatestSubscription(): ?Subscription
    {
        $active = $this->getResolvedActiveSubscription();
        if ($active) {
            return $active;
        }

        if ($this->current_subscription_id) {
            $current = Subscription::with('plan.moduleAccesses')->find($this->current_subscription_id);
            if ($current) {
                return $current;
            }
        }

        return $this->subscriptions()
            ->with('plan.moduleAccesses')
            ->latest('created_at')
            ->first();
    }

    public function hasActiveSubscription(): bool
    {
        return $this->getResolvedActiveSubscription() !== null;
    }

    public function getActiveSubscription(): ?Subscription
    {
        return $this->getResolvedActiveSubscription();
    }

    public function isOnTrial(): bool
    {
        $sub = $this->getResolvedActiveSubscription();
        return $sub && $sub->isOnTrial();
    }

    public function getTrialDaysLeft(): int
    {
        $sub = $this->getResolvedActiveSubscription();
        return $sub ? $sub->getDaysLeftOnTrial() : 0;
    }

    /**
     * Vérifie si l'établissement possède un abonnement valide et non expiré
     */
    public function hasValidSubscription(): bool
    {
        $sub = $this->getResolvedActiveSubscription();
        return $sub && $sub->isActive();
    }

    /**
     * Vérifie si l'abonnement de l'établissement est totalement expiré
     */
    public function isSubscriptionExpired(): bool
    {
        $sub = $this->getResolvedActiveSubscription();
        if ($sub && $sub->isActive()) {
            return false;
        }

        $latest = $this->getResolvedLatestSubscription();
        if (!$latest) {
            return true; // Aucun abonnement = accès bloqué
        }

        return $latest->isExpired();
    }

    /**
     * Retourne la date d'expiration de l'abonnement le plus récent
     */
    public function getSubscriptionExpiryDate(): ?\Carbon\Carbon
    {
        $sub = $this->getResolvedLatestSubscription();
        if (!$sub) {
            return null;
        }
        return $sub->getEffectiveEndDate();
    }
}
