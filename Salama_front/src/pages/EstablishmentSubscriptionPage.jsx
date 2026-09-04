import { useState, useEffect, useMemo, useCallback } from 'react';
import { apiService as api } from '../services/api.js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { toast } from 'sonner';
import { 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Users, 
  Building2, 
  HardDrive, 
  CalendarDays, 
  Clock, 
  Shield, 
  ArrowUpCircle, 
  Crown, 
  Send, 
  Hourglass,
  Layers,
  Check,
  Headphones
} from 'lucide-react';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import SupportContactModal from '../components/SupportContactModal.jsx';

const MODULE_DEFINITIONS = {
  patients: { name: 'Patients & Dossiers médicaux', desc: 'Gestion complète des dossiers et historique' },
  consultations: { name: 'Consultations & Ordonnances', desc: 'Prescriptions, diagnostics et actes' },
  appointments: { name: 'Rendez-vous', desc: 'Agenda et rappels' },
  staff: { name: 'Personnel & Rôles', desc: 'Gestion des utilisateurs et permissions' },
  statistics: { name: 'Statistiques & Rapports', desc: 'Rapports d\'activité et indicateurs' },
  billing: { name: 'Facturation & Mouvements', desc: 'Caisse, reçus et historique financier' },
  settings: { name: 'Paramètres du centre', desc: 'Configuration de l\'établissement' },
  pharmacy: { name: 'Pharmacie & Médicaments', desc: 'Gestion des stocks et délivrance' },
  waiting_queue: { name: "File d'attente", desc: 'Gestion du flux de patients en direct' },
  medical_documents: { name: 'Documents médicaux', desc: 'Archivage et pièces jointes' },
  multi_location: { name: 'Multi-sites', desc: 'Gestion de plusieurs établissements' },
  registre_pf: { name: 'Registre PF', desc: 'Planification familiale' },
  registre_cpn: { name: 'Registre CPN / Échographie', desc: 'Consultations prénatales et échographies' },
  laboratory: { name: 'Laboratoire & Analyses', desc: 'Gestion des examens et résultats' },
  treatments: { name: 'Traitements & Soins', desc: 'Suivi des soins et signes vitaux' },
  equipment: { name: 'Matériel & Équipements', desc: 'Inventaire et maintenance du matériel' },
  financial_dashboard: { name: 'Dashboard financier', desc: 'Analyses financières avancées' },
};

export default function EstablishmentSubscriptionPage() {
  const { modulesAutorises, reloadModules } = useAbonnement();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [message, setMessage] = useState('');
  const [submittingUpgrade, setSubmittingUpgrade] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  const fetchSubscriptionData = useCallback(async () => {
    try {
      const res = await api.subscriptions.getMine();
      if (res?.data?.success) {
        setSubscription(res.data.data);
      }
    } catch (e) {
      console.warn('Erreur chargement abonnement:', e);
    }
  }, []);

  const fetchPlans = useCallback(async () => {
    try {
      const res = await api.subscriptions.getAvailablePlans();
      if (res?.data?.success) {
        setPlans(res.data.data || []);
      }
    } catch (e) {
      console.warn('Erreur chargement plans:', e);
    }
  }, []);

  const fetchMyRequests = useCallback(async () => {
    try {
      const res = await api.upgradeRequests.getMine();
      if (res?.data?.success) {
        setMyRequests(res.data.data || []);
      }
    } catch (e) {
      console.warn('Erreur chargement demandes upgrade:', e);
    }
  }, []);

  // Chargement initial
  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([
        fetchSubscriptionData(),
        fetchPlans(),
        fetchMyRequests()
      ]);
      setLoading(false);
    };

    loadAll();
  }, [fetchSubscriptionData, fetchPlans, fetchMyRequests]);

  // Synchronisation en temps réel (Polling toutes les 5 secondes + écouteur d'événements)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchSubscriptionData();
      fetchPlans();
      fetchMyRequests();
    }, 5000);

    const handleReload = () => {
      fetchSubscriptionData();
      fetchPlans();
      fetchMyRequests();
      reloadModules();
    };

    window.addEventListener('abonnement:reload', handleReload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('abonnement:reload', handleReload);
    };
  }, [fetchSubscriptionData, fetchPlans, fetchMyRequests, reloadModules]);

  // ── Rang des plans (sort_order, puis prix, puis id) ──
  const activePlans = useMemo(
    () => (plans || []).filter(p => p.is_active !== false),
    [plans]
  );

  const rankOf = (plan) => {
    const sorted = [...activePlans].sort((a, b) =>
      (a.sort_order - b.sort_order) || (Number(a.price_monthly) - Number(b.price_monthly)) || (a.id - b.id)
    );
    return sorted.findIndex(x => x.id === plan.id);
  };

  const currentPlan = subscription?.plan;
  const currentIsTop = currentPlan && activePlans.length > 0 && rankOf(currentPlan) === activePlans.length - 1;
  
  const upgradeOptions = useMemo(() => {
    if (!currentPlan) return [];
    const currentRank = rankOf(currentPlan);
    return [...activePlans]
      .filter(p => rankOf(p) > currentRank)
      .sort((a, b) => rankOf(a) - rankOf(b));
  }, [activePlans, currentPlan]);

  const pendingRequest = myRequests.find(r => r.status === 'pending');
  const historyRequests = myRequests.filter(r => r.status !== 'pending');

  // Modules activés pour le plan en cours (les modules désactivés sont exclus)
  const activePlanModules = useMemo(() => {
    if (!currentPlan) return [];

    // Modules autorisés par la configuration backend du plan actif
    const planModuleAccesses = currentPlan.moduleAccesses || currentPlan.module_accesses || [];
    
    // Si des moduleAccesses existent, ne prendre que ceux qui ont is_enabled === true
    const enabledKeys = new Set();

    if (planModuleAccesses.length > 0) {
      planModuleAccesses.forEach(m => {
        if (m.is_enabled) {
          enabledKeys.add(m.module_key);
        }
      });
    }

    // Ajouter aussi les modules du contexte si présents
    (modulesAutorises || []).forEach(k => enabledKeys.add(k));

    // Transformer en liste enrichie
    return Array.from(enabledKeys).map(key => {
      const def = MODULE_DEFINITIONS[key] || { name: key, desc: '' };
      return {
        key,
        name: def.name,
        desc: def.desc,
      };
    });
  }, [currentPlan, modulesAutorises]);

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

  const getRequestBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-600',
    };
    const labels = {
      pending: 'En attente',
      approved: 'Approuvée',
      rejected: 'Rejetée',
      cancelled: 'Annulée',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {status === 'pending' && <Hourglass className="w-3.5 h-3.5" />}
        {status === 'approved' && <CheckCircle2 className="w-3.5 h-3.5" />}
        {status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
        {labels[status] || status}
      </span>
    );
  };

  const handleSubmitUpgrade = async () => {
    if (!selectedPlanId) { toast.error('Veuillez choisir un plan'); return; }
    setSubmittingUpgrade(true);
    try {
      const res = await api.upgradeRequests.create({ requested_plan_id: selectedPlanId, message: message || undefined });
      if (res.data.success) {
        toast.success('Demande envoyée ! Un administrateur vous répondra sous 24h.');
        setSelectedPlanId(null);
        setMessage('');
        fetchMyRequests();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Erreur lors de l'envoi de la demande");
    } finally {
      setSubmittingUpgrade(false);
    }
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Aucun abonnement actif</h2>
          <p className="text-gray-500 mb-6">Votre établissement n'a pas encore d'abonnement actif configuré par les administrateurs.</p>
          <Button disabled className="bg-teal-600 text-white">
            Contacter l'administrateur
          </Button>
        </div>
      </div>
    );
  }

  const plan = subscription.plan;
  const usage = subscription.usage_summary || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon abonnement</h1>
          <p className="text-sm text-gray-500 mt-1">Détails et statut en temps réel de votre plan actif</p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowSupportModal(true)}
            className="border-teal-200 text-teal-700 hover:bg-teal-50 hover:border-teal-300 font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Headphones className="w-4 h-4 text-teal-600" />
            <span>Contacter le support</span>
          </Button>
          {getStatusBadge(subscription.status)}
        </div>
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
                    {subscription.trial_days_left || 0} jours d'essai restants
                  </span>
                )}
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Plan actif
                </span>
              </div>
              <p className="text-gray-500 mt-1">{plan?.description}</p>
              <div className="flex items-baseline gap-1 mt-3">
                <span className="text-3xl font-bold text-gray-900">
                  {Number(plan?.price_monthly || 0).toLocaleString()} Ar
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
              <p className="text-xs text-gray-500 mb-1">Cycle de facturation</p>
              <p className="font-medium capitalize">{subscription.billing_cycle === 'monthly' ? 'Mensuel' : 'Annuel'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Date de début</p>
              <p className="font-medium">{subscription.starts_at ? new Date(subscription.starts_at).toLocaleDateString('fr-FR') : '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Date d'expiration</p>
              <p className="font-medium">{subscription.ends_at ? new Date(subscription.ends_at).toLocaleDateString('fr-FR') : '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Renouvellement automatique</p>
              <p className="font-medium">{subscription.auto_renew ? 'Activé' : 'Désactivé'}</p>
            </div>
          </div>

          {/* ── Section Modules Inclus dans le plan actif ── */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-teal-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Modules inclus ({activePlanModules.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {activePlanModules.map((mod) => (
                <div 
                  key={mod.key}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-teal-900 text-xs font-medium"
                >
                  <div className="w-5 h-5 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-teal-700" />
                  </div>
                  <span className="truncate">{mod.name}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Upgrade d'abonnement ── */}
      {currentIsTop ? (
        <Card className="border-2 border-teal-200 bg-teal-50/50">
          <CardContent className="p-6 flex items-center gap-4">
            <Crown className="w-10 h-10 text-teal-500 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Vous bénéficiez du plan le plus élevé</h2>
              <p className="text-sm text-gray-600 mt-0.5">
                Votre établissement profite de toutes les fonctionnalités avancées disponibles.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className={`border-2 ${pendingRequest ? 'border-amber-300' : 'border-indigo-200'}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpCircle className="w-5 h-5 text-indigo-500" />
              Upgrader mon abonnement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingRequest ? (
              <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <Hourglass className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Demande en attente de réponse</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Votre demande d'upgrade vers <span className="font-semibold">{pendingRequest.requested_plan?.display_name}</span>
                    {' '}(envoyée le {new Date(pendingRequest.created_at).toLocaleDateString('fr-FR')}) est en cours de traitement.
                  </p>
                  <p className="text-sm text-amber-700 font-medium mt-2">
                    Un administrateur vous répondra sous 24h. Vous serez notifié dès la réponse.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-600">
                  Vous êtes actuellement sur le plan <span className="font-semibold">{plan?.display_name}</span>.
                  Choisissez le plan vers lequel vous souhaitez passer.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {upgradeOptions.map(option => {
                    const selected = selectedPlanId === option.id;
                    const optionEnabledModules = (option.moduleAccesses || option.module_accesses || [])
                      .filter(m => m.is_enabled)
                      .map(m => MODULE_DEFINITIONS[m.module_key]?.name || m.module_name || m.module_key);

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSelectedPlanId(option.id)}
                        className={`text-left rounded-xl border-2 p-4 transition-all ${
                          selected ? 'border-indigo-500 bg-indigo-50 shadow-sm' : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {option.is_popular && (
                              <span className="inline-flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                                <Crown className="w-3 h-3" /> Populaire
                              </span>
                            )}
                            <h3 className="font-semibold text-gray-900">{option.display_name}</h3>
                          </div>
                          <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selected ? 'border-indigo-500' : 'border-gray-300'}`}>
                            {selected && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                        <p className="mt-2 text-lg font-bold text-gray-900">
                          {Number(option.price_monthly).toLocaleString()} Ar <span className="text-xs font-normal text-gray-500">/mois</span>
                        </p>

                        {optionEnabledModules.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-500">
                            <span className="font-medium text-gray-700">Modules inclus : </span>
                            {optionEnabledModules.slice(0, 4).join(', ')}
                            {optionEnabledModules.length > 4 && ` +${optionEnabledModules.length - 4} autres`}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Message (optionnel)</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Précisez vos besoins (nombre d'utilisateurs, modules souhaités...)"
                    className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-xs text-gray-500">
                    Votre demande sera examinée par nos administrateurs.
                  </p>
                  <Button
                    onClick={handleSubmitUpgrade}
                    disabled={!selectedPlanId || submittingUpgrade}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                  >
                    {submittingUpgrade ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Envoyer la demande
                  </Button>
                </div>
                <p className="text-xs text-teal-600 font-medium">
                  <Clock className="w-3.5 h-3.5 inline mr-1" />
                  Réponse sous 24h par un administrateur.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Historique des demandes ── */}
      {historyRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Historique de mes demandes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {historyRequests.map(req => (
                <div key={req.id} className="flex items-start justify-between gap-4 p-4 rounded-lg border border-gray-100 bg-gray-50/50">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm text-gray-900">
                        {req.current_plan?.display_name} → {req.requested_plan?.display_name}
                      </p>
                      {getRequestBadge(req.status)}
                    </div>
                    {req.message && <p className="text-xs text-gray-500 mt-1">« {req.message} »</p>}
                    {req.admin_notes && (
                      <p className="text-xs text-gray-600 mt-1">
                        <span className="font-medium">Réponse admin :</span> {req.admin_notes}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {new Date(req.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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

      {/* Bannière Assistance & Support */}
      <div className="rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50/80 to-emerald-50/80 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">Besoin d'un accompagnement personnalisé ?</h4>
            <p className="text-xs text-gray-600 mt-0.5">
              Notre équipe d'assistance et les superadministrateurs sont à votre écoute pour vos questions d'abonnement ou de paramétrage.
            </p>
          </div>
        </div>
        <Button
          type="button"
          onClick={() => setShowSupportModal(true)}
          className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium shrink-0 px-4 py-2"
        >
          Contacter le support
        </Button>
      </div>

      {/* Modale d'informations de support */}
      <SupportContactModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </div>
  );
}

