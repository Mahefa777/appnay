<?php

namespace App\Console\Commands;

use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Console\Command;

class CheckSubscriptionExpiry extends Command
{
    protected $signature = 'subscriptions:check-expiry';
    protected $description = 'Check and update expired subscriptions, send alerts for trial ending soon';

    public function handle()
    {
        $this->info('Checking subscription expiry...');

        // Expire trial subscriptions that have ended
        $expiredTrials = Subscription::where('status', 'trial')
            ->where('trial_ends_at', '<', Carbon::now())
            ->get();

        foreach ($expiredTrials as $sub) {
            $sub->update(['status' => 'expired']);
            $sub->etablissement?->update(['subscription_status' => 'expired']);

            $etabName = $sub->etablissement?->nom ?? 'Inconnu';
            $this->warn("Trial expired for: {$etabName}");
        }

        // Auto-renew active subscriptions past end date with auto_renew enabled
        $renewActives = Subscription::where('status', 'active')
            ->where('ends_at', '<', Carbon::now())
            ->where('auto_renew', true)
            ->get();

        foreach ($renewActives as $sub) {
            $sub->renew();
            $etabName = $sub->etablissement?->nom ?? 'Inconnu';
            $this->info("Subscription auto-renewed for: {$etabName}");
        }

        // Expire active subscriptions past end date without auto_renew
        $expiredActives = Subscription::where('status', 'active')
            ->where('ends_at', '<', Carbon::now())
            ->where('auto_renew', false)
            ->get();

        foreach ($expiredActives as $sub) {
            $sub->update(['status' => 'expired']);
            $sub->etablissement?->update(['subscription_status' => 'expired']);

            $etabName = $sub->etablissement?->nom ?? 'Inconnu';
            $this->warn("Subscription expired for: {$etabName}");
        }

        // Alert for trials ending soon (within 3 days)
        $trialsEndingSoon = Subscription::where('status', 'trial')
            ->where('trial_ends_at', '<=', Carbon::now()->addDays(3))
            ->where('trial_ends_at', '>', Carbon::now())
            ->get();

        foreach ($trialsEndingSoon as $sub) {
            $daysLeft = Carbon::now()->diffInDays($sub->trial_ends_at, false);
            $etabName = $sub->etablissement?->nom ?? 'Inconnu';
            $this->info("Trial ending soon for {$etabName}: {$daysLeft} days left");
        }

        $this->info("Done. {$expiredTrials->count()} trials expired, {$expiredActives->count()} subscriptions expired, {$trialsEndingSoon->count()} trials ending soon.");
    }
}