<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SubscriptionUsage extends Model
{
    use SoftDeletes;
    protected $table = 'subscription_usages';

    protected $fillable = [
        'subscription_id',
        'metric_key',
        'metric_name',
        'value',
        'period_start',
        'period_end',
        'metadata',
    ];

    protected $casts = [
        'period_start' => 'datetime',
        'period_end' => 'datetime',
        'metadata' => 'json',
    ];

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public static function getCurrentUsage(Subscription $subscription, string $metricKey): int
    {
        $usage = static::where('subscription_id', $subscription->id)
            ->where('metric_key', $metricKey)
            ->where('period_start', '<=', now())
            ->where('period_end', '>=', now())
            ->first();

        return $usage?->value ?? 0;
    }

    public static function incrementUsage(Subscription $subscription, string $metricKey, string $metricName, int $increment = 1): void
    {
        $usage = static::firstOrCreate(
            [
                'subscription_id' => $subscription->id,
                'metric_key' => $metricKey,
                'period_start' => now()->startOfMonth(),
                'period_end' => now()->endOfMonth(),
            ],
            [
                'metric_name' => $metricName,
                'value' => 0,
            ]
        );

        $usage->increment('value', $increment);
    }
}