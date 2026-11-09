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

    public function hasActiveSubscription(): bool
    {
        return $this->activeSubscription?->isActive() ?? false;
    }

    public function getActiveSubscription(): ?Subscription
    {
        return $this->activeSubscription;
    }

    public function isOnTrial(): bool
    {
        $sub = $this->activeSubscription;
        return $sub && $sub->isOnTrial();
    }

    public function getTrialDaysLeft(): int
    {
        $sub = $this->activeSubscription;
        return $sub ? $sub->getDaysLeftOnTrial() : 0;
    }

    /**
     * Vérifie si l'établissement possède un abonnement valide et non expiré
     */
    public function hasValidSubscription(): bool
    {
        $sub = $this->activeSubscription;
        return $sub && $sub->isActive();
    }

    /**
     * Vérifie si l'abonnement de l'établissement est totalement expiré
     */
    public function isSubscriptionExpired(): bool
    {
        $sub = $this->activeSubscription ?? $this->subscriptions()->latest('created_at')->first();
        if (!$sub) {
            return true; // Aucun abonnement = accès bloqué
        }
        return $sub->isExpired();
    }

    /**
     * Retourne la date d'expiration de l'abonnement le plus récent
     */
    public function getSubscriptionExpiryDate(): ?\Carbon\Carbon
    {
        $sub = $this->activeSubscription ?? $this->subscriptions()->latest('created_at')->first();
        if (!$sub) {
            return null;
        }
        return $sub->getEffectiveEndDate();
    }
}
