<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Subscription extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $table = 'subscriptions';

    protected $fillable = [
        'etablissement_id',
        'subscription_plan_id',
        'status',
        'billing_cycle',
        'starts_at',
        'trial_ends_at',
        'ends_at',
        'cancelled_at',
        'auto_renew',
        'metadata',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'trial_ends_at' => 'datetime',
        'ends_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'auto_renew' => 'boolean',
        'metadata' => 'array',
    ];

    const STATUS_TRIAL = 'trial';
    const STATUS_ACTIVE = 'active';
    const STATUS_PAST_DUE = 'past_due';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_EXPIRED = 'expired';
    const STATUS_ON_HOLD = 'on_hold';

    const BILLING_MONTHLY = 'monthly';
    const BILLING_YEARLY = 'yearly';

    public function etablissement(): BelongsTo
    {
        return $this->belongsTo(Etablissement::class, 'etablissement_id');
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'subscription_plan_id');
    }

    public function usageLogs(): HasMany
    {
        return $this->hasMany(SubscriptionUsage::class, 'subscription_id');
    }

    public function isActive(): bool
    {
        if ($this->status === self::STATUS_TRIAL) {
            return $this->isOnTrial();
        }

        if ($this->status === self::STATUS_ACTIVE) {
            return !$this->isExpired();
        }

        return false;
    }

    public function isTrial(): bool
    {
        return $this->status === self::STATUS_TRIAL;
    }

    public function isOnTrial(): bool
    {
        if (!$this->isTrial()) {
            return false;
        }

        $trialEnd = $this->trial_ends_at ?? $this->ends_at;
        return $trialEnd && $trialEnd->isFuture();
    }

    public function getDaysLeftOnTrial(): int
    {
        if (!$this->isOnTrial()) {
            return 0;
        }

        $trialEnd = $this->trial_ends_at ?? $this->ends_at;
        return max(0, Carbon::now()->diffInDays($trialEnd, false));
    }

    public function isExpired(): bool
    {
        if (in_array($this->status, [self::STATUS_EXPIRED, self::STATUS_CANCELLED], true)) {
            return true;
        }

        if ($this->isTrial()) {
            $trialEnd = $this->trial_ends_at ?? $this->ends_at;
            return !$trialEnd || $trialEnd->isPast();
        }

        if (!$this->ends_at) {
            return false;
        }

        return $this->ends_at->isPast();
    }

    public function getEffectiveEndDate(): ?Carbon
    {
        return $this->isTrial() ? ($this->trial_ends_at ?? $this->ends_at) : $this->ends_at;
    }

    public function hasModule(string $moduleKey): bool
    {
        return $this->plan && $this->plan->hasModule($moduleKey);
    }

    public function getLimit(string $key, $default = null)
    {
        return $this->plan ? $this->plan->getLimit($key, $default) : $default;
    }

    public function getMaxPatients(): ?int
    {
        return $this->getLimit('max_patients');
    }

    public function getMaxStaff(): ?int
    {
        return $this->getLimit('max_staff');
    }

    public function getMaxLocations(): ?int
    {
        return $this->getLimit('max_locations');
    }

    public function getMaxStorageMb(): ?int
    {
        return $this->getLimit('max_storage_mb');
    }

    public function getCurrentUsage(string $metric): int
    {
        return $this->usageLogs()
            ->where('metric_key', $metric)
            ->where('period_start', '<=', Carbon::now())
            ->where('period_end', '>=', Carbon::now())
            ->sum('value');
    }

    public function incrementUsage(string $metric, int $value = 1): void
    {
        $today = Carbon::today();
        $periodStart = $today->copy()->startOfMonth();
        $periodEnd = $today->copy()->endOfMonth();

        $usage = $this->usageLogs()
            ->firstOrCreate([
                'metric_key' => $metric,
                'period_start' => $periodStart,
                'period_end' => $periodEnd,
            ], [
                'metric_name' => $metric,
                'value' => 0,
            ]);

        $usage->increment('value', $value);
    }

    public function decrementUsage(string $metric, int $value = 1): void
    {
        $today = Carbon::today();
        $periodStart = $today->copy()->startOfMonth();
        $periodEnd = $today->copy()->endOfMonth();

        $usage = $this->usageLogs()
            ->where('metric_key', $metric)
            ->where('period_start', $periodStart)
            ->where('period_end', $periodEnd)
            ->first();

        if ($usage) {
            $usage->decrement('value', $value);
            if ($usage->value < 0) {
                $usage->update(['value' => 0]);
            }
        }
    }

    public function isOverLimit(string $metric): bool
    {
        $max = $this->getLimit("max_{$metric}");
        if ($max === null || $max === 0) {
            return false; // Unlimited
        }

        return $this->getCurrentUsage($metric) >= $max;
    }

    public function getUsagePercentage(string $metric): float
    {
        $max = $this->getLimit("max_{$metric}");
        if ($max === null || $max === 0) {
            return 0; // Unlimited
        }

        $current = $this->getCurrentUsage($metric);
        return min(100, round(($current / $max) * 100, 2));
    }

    public function cancel(): void
    {
        $this->update([
            'status' => self::STATUS_CANCELLED,
            'cancelled_at' => Carbon::now(),
            'auto_renew' => false,
        ]);
    }

    public function renew(?string $cycle = null): bool
    {
        $billingCycle = $cycle ?? $this->billing_cycle ?? self::BILLING_MONTHLY;
        $now = Carbon::now();
        $endsAt = ($billingCycle === self::BILLING_YEARLY)
            ? (clone $now)->addYear()
            : (clone $now)->addMonth();

        $this->update([
            'status'        => self::STATUS_ACTIVE,
            'billing_cycle' => $billingCycle,
            'starts_at'     => $now,
            'ends_at'       => $endsAt,
            'trial_ends_at' => null,
            'cancelled_at'  => null,
            'auto_renew'    => true,
        ]);

        if ($this->etablissement) {
            $this->etablissement->update([
                'current_subscription_id' => $this->id,
                'subscription_status'     => self::STATUS_ACTIVE,
                'trial_ends_at'           => null,
            ]);
        }

        return true;
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', [self::STATUS_TRIAL, self::STATUS_ACTIVE]);
    }

    public function scopeExpired($query)
    {
        return $query->where('ends_at', '<', Carbon::now())
            ->whereIn('status', [self::STATUS_ACTIVE, self::STATUS_TRIAL]);
    }

    public function scopeTrialEndingSoon($query, int $days = 3)
    {
        return $query->where('status', self::STATUS_TRIAL)
            ->where('trial_ends_at', '<=', Carbon::now()->addDays($days))
            ->where('trial_ends_at', '>', Carbon::now());
    }
}