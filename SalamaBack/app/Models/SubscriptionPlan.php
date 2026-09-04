<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class SubscriptionPlan extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $table = 'subscription_plans';

    protected $fillable = [
        'name',
        'display_name',
        'description',
        'price_monthly',
        'price_yearly',
        'trial_days',
        'is_active',
        'is_popular',
        'features',
        'limits',
        'modules',
        'sort_order',
    ];

    protected $casts = [
        'price_monthly' => 'decimal:2',
        'price_yearly' => 'decimal:2',
        'trial_days' => 'integer',
        'is_active' => 'boolean',
        'is_popular' => 'boolean',
        'features' => 'array',
        'limits' => 'array',
        'modules' => 'array',
        'sort_order' => 'integer',
    ];

    public function moduleAccesses(): HasMany
    {
        return $this->hasMany(ModuleAccess::class, 'subscription_plan_id');
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class, 'subscription_plan_id');
    }

    public function hasModule(string $moduleKey): bool
    {
        return $this->moduleAccesses()
            ->where('module_key', $moduleKey)
            ->where('is_enabled', true)
            ->exists();
    }

    public function getEnabledModules(): array
    {
        return $this->moduleAccesses()
            ->where('is_enabled', true)
            ->orderBy('sort_order')
            ->get()
            ->pluck('module_key')
            ->toArray();
    }

    public function getLimit(string $key, $default = null)
    {
        $limits = $this->limits ?? [];
        return $limits[$key] ?? $default;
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
}