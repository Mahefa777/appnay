import { useState, useEffect } from 'react';
import { apiService as api } from '../services/api.js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { toast } from 'sonner';
import { CreditCard, CheckCircle2, XCircle, AlertTriangle, Users, Building2, HardDrive, CalendarDays, Clock, Shield, ArrowUpCircle } from 'lucide-react';

export default function EstablishmentSubscriptionPage() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const etabData = localStorage.getItem('etablissement_data');
    if (!etabData) { setLoading(false); return; }
    const etab = JSON.parse(etabData);

    api.subscriptions.getByEtablissement(etab.id)
      .then(res => {
        if (res.data.success) setSubscription(res.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      trial: 'bg-blue-100 text-blue-800',
      expired: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      past_due: 'bg-yellow-100 text-yellow-800',
    };
    const labels = {
      active: 'Abonnement actif',
      trial: 'Période d\'essai',
      expired: 'Expiré',
      cancelled: 'Annulé',
      past_due: 'Paiement en retard',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status === 'active' && <CheckCircle2 className="w-4 h-4" />}
        {status === 'trial' && <Clock className="w-4 h-4" />}
        {status === 'expired' && <XCircle className="w-4 h-4" />}
        {(status === 'past_due' || status === 'cancelled') && <AlertTriangle className="w-4 h-4" />}
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center py-20">
          <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Aucun abonnement</h2>
          <p className="text-gray-500 mb-6">Votre établissement n'a pas encore d'abonnement actif.</p>
          <Button disabled className="bg-teal-600 text-white">
            Contacter l'administrateur
          </Button>
        </div>
      </div>
    );
  }

  const plan = subscription.plan;
  const enabledModules = plan?.enabled_modules || [];
  const disabledModules = plan?.disabled_modules || [];
  const limitPatients = plan?.limits?.max_patients;
  const limitStaff = plan?.limits?.max_staff;
  const limitLocations = plan?.limits?.max_locations;
  const limitStorage = plan?.limits?.max_storage_mb;
  const usage = subscription.usage_summary || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon abonnement</h1>
          <p className="text-sm text-gray-500 mt-1">Détails de votre plan d'abonnement</p>
        </div>
        {getStatusBadge(subscription.status)}
      </div>

      {/* Plan info */}
      <Card className={`border-2 ${plan?.is_popular ? 'border-teal-400' : 'border-gray-200'}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-900">{plan?.display_name || 'Plan'}</h2>
                {subscription.status === 'trial' && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                    {subscription.trial_days_left || 0} jours restants
                  </span>
                )}
              </div>
              <p className="text-gray-500 mt-1">{plan?.description}</p>
              <div className="flex items-baseline gap-1 mt-3">
                <span className="text-3xl font-bold text-gray-900">
                  {plan?.price_monthly?.toLocaleString()} Ar
                </span>
                <span className="text-gray-500">/mois</span>
              </div>
            </div>
            <div className="hidden sm:block">
              <Shield className={`w-12 h-12 ${plan?.is_popular ? 'text-teal-500' : 'text-gray-300'}`} />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500 mb-1">Cycle</p>
              <p className="font-medium capitalize">{subscription.billing_cycle === 'monthly' ? 'Mensuel' : 'Annuel'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Début</p>
              <p className="font-medium">{subscription.starts_at ? new Date(subscription.starts_at).toLocaleDateString() : '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Fin</p>
              <p className="font-medium">{subscription.ends_at ? new Date(subscription.ends_at).toLocaleDateString() : '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Renouvellement auto</p>
              <p className="font-medium">{subscription.auto_renew ? 'Activé' : 'Désactivé'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage meters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Patients</span>
            </div>
            <p className="text-2xl font-bold">{usage.patients_count?.current || 0}</p>
            <p className="text-xs text-gray-500">Limite: {usage.patients_count?.limit ? `${usage.patients_count.limit}` : 'Illimitée'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-teal-500" />
              <span className="text-sm font-medium text-gray-700">Personnel</span>
            </div>
            <p className="text-2xl font-bold">{usage.staff_count?.current || 0}</p>
            <p className="text-xs text-gray-500">Limite: {usage.staff_count?.limit ? `${usage.staff_count.limit}` : 'Illimitée'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <HardDrive className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium text-gray-700">Stockage</span>
            </div>
            <p className="text-2xl font-bold">{usage.storage_mb?.current || 0} Mo</p>
            <p className="text-xs text-gray-500">Limite: {usage.storage_mb?.limit ? `${usage.storage_mb.limit} Mo` : 'Illimitée'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Modules */}
      <Card>
        <CardHeader>
          <CardTitle>Modules disponibles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[...(enabledModules || [])].sort((a, b) => a.sort_order - b.sort_order).map(mod => (
              <div key={mod.module_key} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm text-gray-900">{mod.module_name}</p>
                  <p className="text-xs text-gray-500">{mod.description}</p>
                </div>
              </div>
            ))}
            {[...(disabledModules || [])].sort((a, b) => a.sort_order - b.sort_order).map(mod => (
              <div key={mod.module_key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 opacity-60">
                <XCircle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm text-gray-700">{mod.module_name}</p>
                  <p className="text-xs text-gray-400">{mod.description}</p>
                  <p className="text-xs text-teal-600 font-medium mt-0.5">Premium</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}