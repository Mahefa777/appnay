import Pagination from '../components/ui/Pagination.jsx';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import api, { apiService } from '../services/api.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { toast } from 'sonner';
import {
  CreditCard, Users, Package, CheckCircle2, XCircle, AlertTriangle,
  Search, ChevronLeft, ChevronRight, Crown, Building2, CalendarDays,
  RotateCcw, Ban, Plus, Sparkles, ArrowLeft, LogOut, Filter, ArrowUpDown, ArrowUp, ArrowDown, RefreshCw, X
} from 'lucide-react';
import { Spinner } from '../components/ui/Spinner.jsx';

// ── AFFICHAGE UNIQUEMENT : modules masqués des cartes Plans (logique métier inchangée) ──
const HIDDEN_PLAN_MODULES = {
  standard: ['laboratory'],
  premium: ['laboratory', 'medical_documents'],
};

const isModuleVisibleInPlan = (plan, mod) => {
  const planName = (plan?.name || '').toLowerCase();
  const hidden = HIDDEN_PLAN_MODULES[planName] || [];
  return !hidden.includes(mod?.module_key);
};

const STATUS_STYLES = {
  active:    { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Actif' },
  trial:     { bg: 'bg-blue-50',    text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'Essai' },
  expired:   { bg: 'bg-red-50',     text: 'text-red-700',     dot: 'bg-red-500',     label: 'Expiré' },
  cancelled: { bg: 'bg-gray-100',   text: 'text-gray-600',    dot: 'bg-gray-400',    label: 'Annulé' },
  past_due:  { bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-500',   label: 'En retard' },
};

const REQUEST_STATUS_STYLES = {
  pending:  { bg: 'bg-amber-100', text: 'text-amber-800', label: 'En attente' },
  approved: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Approuvée' },
  rejected: { bg: 'bg-red-100', text: 'text-red-700', label: 'Rejetée' },
  cancelled:{ bg: 'bg-gray-100', text: 'text-gray-600', label: 'Annulée' },
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-md">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${color.bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-6 h-6 ${color.text}`} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  </div>
);

export default function SubscriptionsManagementPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error(e);
    } finally {
      toast.success('Déconnexion réussie');
      navigate('/tritor52/login', { replace: true });
    }
  };
  const [subscriptions, setSubscriptions]       = useState([]);
  const [plans, setPlans]                       = useState([]);
  const [stats, setStats]                       = useState(null);
  const [loading, setLoading]                   = useState(true);
  const [search, setSearch]                     = useState('');
  const [searchDebounce, setSearchDebounce]     = useState('');
  const [statusFilter, setStatusFilter]         = useState(''); // '' | 'active' | 'trial' | 'past_due' | 'expired' | 'cancelled'
  const [planFilter, setPlanFilter]             = useState(''); // '' | subscription_plan_id
  const [cycleFilter, setCycleFilter]           = useState(''); // '' | 'monthly' | 'yearly'
  const [etabFilter, setEtabFilter]             = useState(''); // '' | etablissement_id
  const [dateDebut, setDateDebut]               = useState('');
  const [dateFin, setDateFin]                   = useState('');
  const [quickTab, setQuickTab]                 = useState('all'); // all | active | trial | past_due | expired | cancelled
  const [sortBy, setSortBy]                     = useState('created_at');
  const [sortOrder, setSortOrder]               = useState('desc');
  const [counts, setCounts]                     = useState(null);
  const [page, setPage]                         = useState(1);
  const [pagination, setPagination]             = useState(null);
  const [selectedSub, setSelectedSub]           = useState(null);
  const [showAssignModal, setShowAssignModal]   = useState(false);
  const [etablissements, setEtablissements]     = useState([]);
  const [assignForm, setAssignForm]             = useState({
    etablissement_id: '',
    subscription_plan_id: '',
    billing_cycle: 'monthly',
  });
  const [showEditModal, setShowEditModal]       = useState(false);
  const [editingPlan, setEditingPlan]           = useState(null);
  const [editPlanForm, setEditPlanForm]         = useState({});
  const [savingPlan, setSavingPlan]             = useState(false);
  const [togglingModule, setTogglingModule]     = useState(null);

  // ── Demandes d'upgrade ──
  const [upgradeRequests, setUpgradeRequests]   = useState([]);
  const [upgradeLoading, setUpgradeLoading]     = useState(false);
  const [upgradeFilter, setUpgradeFilter]       = useState('');
  const [upgradePage, setUpgradePage]           = useState(1);
  const [upgradePagination, setUpgradePagination] = useState(null);
  const [respondTarget, setRespondTarget]       = useState(null);
  const [respondNotes, setRespondNotes]         = useState('');
  const [responding, setResponding]             = useState(false);

  // Recherche anti-rebond (350 ms)
  const searchTimer = useRef(null);
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearchDebounce((prev) => (prev === search ? prev : search));
      setPage(1);
    }, 350);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [search]);

  // État des filtres actifs
  const hasActiveFilters = Boolean(
    searchDebounce ||
    statusFilter ||
    planFilter ||
    cycleFilter ||
    etabFilter ||
    dateDebut ||
    dateFin ||
    sortBy !== 'created_at' ||
    sortOrder !== 'desc' ||
    quickTab !== 'all'
  );

  const resetFilters = () => {
    setSearch('');
    setSearchDebounce('');
    setStatusFilter('');
    setPlanFilter('');
    setCycleFilter('');
    setEtabFilter('');
    setDateDebut('');
    setDateFin('');
    setSortBy('created_at');
    setSortOrder('desc');
    setQuickTab('all');
    setPage(1);
  };

  const handleQuickTab = (tab) => {
    setQuickTab(tab);
    setPage(1);
    if (tab === 'all') {
      setStatusFilter('');
    } else {
      setStatusFilter(tab);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const loadSubscriptions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.subscriptions.getAll({
        page,
        per_page: 10,
        search: searchDebounce || undefined,
        status: statusFilter || undefined,
        subscription_plan_id: planFilter || undefined,
        billing_cycle: cycleFilter || undefined,
        etablissement_id: etabFilter || undefined,
        date_debut: dateDebut || undefined,
        date_fin: dateFin || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });

      const pData = res.data?.data;
      if (pData?.data && Array.isArray(pData.data)) {
        setSubscriptions(pData.data);
        setPagination({
          current_page: pData.current_page || page,
          last_page: pData.last_page || 1,
          total: pData.total ?? pData.data.length,
        });
      } else if (Array.isArray(pData)) {
        setSubscriptions(pData);
        setPagination(null);
      } else {
        setSubscriptions([]);
        setPagination(null);
      }

      if (res.data?.counts) {
        setCounts(res.data.counts);
      }
    } catch {
      toast.error('Erreur chargement des abonnements');
    } finally {
      setLoading(false);
    }
  }, [page, searchDebounce, statusFilter, planFilter, cycleFilter, etabFilter, dateDebut, dateFin, sortBy, sortOrder]);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, planFilter, cycleFilter, etabFilter, dateDebut, dateFin, sortBy, sortOrder]);

  const loadInitialData = async () => {
    try {
      const [plansRes, statsRes, etabRes] = await Promise.all([
        apiService.subscriptions.getPlans(),
        apiService.subscriptions.getStats(),
        api.get('/admin/etablissements?per_page=100'),
      ]);
      setPlans(plansRes.data?.data || []);
      setStats(statsRes.data?.data || null);
      setEtablissements(etabRes.data?.data?.data || etabRes.data?.data || []);
    } catch {
      toast.error('Erreur chargement des informations');
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadUpgradeRequests = async () => {
    setUpgradeLoading(true);
    try {
      const res = await apiService.upgradeRequests.getAll({ per_page: 10, status: upgradeFilter || undefined, page: upgradePage });
      setUpgradeRequests(res.data.data?.data || res.data.data || []);
      setUpgradePagination(res.data.data?.pagination || null);
    } catch {
      toast.error('Erreur chargement demandes d\'upgrade');
    } finally {
      setUpgradeLoading(false);
    }
  };

  useEffect(() => { loadUpgradeRequests(); }, [upgradeFilter, upgradePage]);

  const openRespondModal = (request, action) => {
    setRespondTarget({ request, action });
    setRespondNotes('');
  };

  const handleRespond = async () => {
    if (!respondTarget) return;
    setResponding(true);
    try {
      const res = await apiService.upgradeRequests.respond(respondTarget.request.id, {
        status: respondTarget.action,
        admin_notes: respondNotes || undefined,
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setRespondTarget(null);
        setRespondNotes('');
        loadUpgradeRequests();
        loadSubscriptions();
        loadInitialData();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la réponse');
    } finally {
      setResponding(false);
    }
  };

  const handleAssign = async () => {
    if (!assignForm.etablissement_id || !assignForm.subscription_plan_id) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    try {
      const res = await apiService.subscriptions.assign(assignForm);
      if (res.data.success) {
        toast.success(res.data.message);
        setShowAssignModal(false);
        setAssignForm({ etablissement_id: '', subscription_plan_id: '', billing_cycle: 'monthly' });
        loadSubscriptions();
        loadInitialData();
      }
    } catch { toast.error('Erreur assignation plan'); }
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setEditPlanForm({
      display_name: plan.display_name ?? '',
      price_monthly: plan.price_monthly ?? 0,
      price_yearly: plan.price_yearly ?? 0,
      max_patients: plan.limits?.max_patients ?? null,
      max_staff: plan.limits?.max_staff ?? null,
      max_locations: plan.limits?.max_locations ?? null,
      max_storage_mb: plan.limits?.max_storage_mb ?? null,
    });
    setShowEditModal(true);
  };

  const handlePlanFieldChange = (key, value) => {
    setEditPlanForm(f => ({ ...f, [key]: value === '' || value === null ? null : Number(value) }));
  };

  const handlePlanTextChange = (key, value) => {
    setEditPlanForm(f => ({ ...f, [key]: value }));
  };

  const handleSavePlan = async () => {
    if (!editingPlan) return;
    setSavingPlan(true);
    try {
      const data = {
        display_name: editPlanForm.display_name,
        price_monthly: editPlanForm.price_monthly,
        price_yearly: editPlanForm.price_yearly,
        limits: {
          max_patients: editPlanForm.max_patients,
          max_staff: editPlanForm.max_staff,
          max_locations: editPlanForm.max_locations,
          max_storage_mb: editPlanForm.max_storage_mb,
        },
      };
      const res = await apiService.subscriptions.updatePlan(editingPlan.id, data);
      if (res.data.success) {
        toast.success('Plan mis à jour');
        setShowEditModal(false);
        setEditingPlan(null);
        await loadSubscriptions();
        await loadInitialData();
        // Déclencher un événement pour recharger les modules et limites côté établissement
        window.dispatchEvent(new CustomEvent('abonnement:reload'));
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur mise à jour du plan');
    } finally {
      setSavingPlan(false);
    }
  };

  const handleToggleModule = async (planId, moduleId) => {
    setTogglingModule(moduleId);
    try {
      const res = await apiService.subscriptions.toggleModule(planId, moduleId);
      if (res.data.success) {
        toast.success(res.data.message);
        loadSubscriptions();
        loadInitialData();
        // Déclencher un événement pour recharger les modules côté établissement
        window.dispatchEvent(new CustomEvent('abonnement:reload'));
      }
    } catch {
      toast.error('Erreur modification module');
    } finally {
      setTogglingModule(null);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Annuler cet abonnement ?')) return;
    try {
      const res = await apiService.subscriptions.cancel(id);
      toast.success(res.data?.message || 'Abonnement annulé');
      await loadSubscriptions();
      await loadInitialData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de l\'annulation');
    }
  };

  const handleRenew = async (id) => {
    try {
      const res = await apiService.subscriptions.renew(id);
      toast.success(res.data?.message || 'Abonnement renouvelé avec succès');
      await loadSubscriptions();
      await loadInitialData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors du renouvellement');
    }
  };

  const StatusBadge = ({ status }) => {
    const s = STATUS_STYLES[status] || STATUS_STYLES.cancelled;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
        {s.label}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Abonnements</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les plans et abonnements des établissements</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setShowAssignModal(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm h-10 px-5">
            <Crown className="w-4 h-4 mr-2" /> Assigner un plan
          </Button>
        </div>
      </div>

      {/* ── Stats ── */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={CreditCard} label="Abonnements actifs" value={stats.active_subscriptions || 0} color={{ bg: 'bg-indigo-50', text: 'text-indigo-600' }} />
          <StatCard icon={Users} label="En période d'essai" value={stats.trial_subscriptions || 0} color={{ bg: 'bg-blue-50', text: 'text-blue-600' }} />
          <StatCard icon={XCircle} label="Expirés" value={stats.expired_subscriptions || 0} color={{ bg: 'bg-red-50', text: 'text-red-600' }} />
          <StatCard icon={Package} label="Plans disponibles" value={stats.total_plans || 0} color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }} />
        </div>
      )}

      {/* ── Demandes d'upgrade ── */}
      <section>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Demandes d'upgrade</h2>
              <p className="text-xs text-gray-500 mt-0.5">Demandes envoyées par les établissements pour changer de plan</p>
            </div>
            <div className="flex gap-2 items-center">
              <select
                value={upgradeFilter}
                onChange={(e) => { setUpgradeFilter(e.target.value); setUpgradePage(1); }}
                className="h-9 px-3 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                <option value="">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="approved">Approuvées</option>
                <option value="rejected">Rejetées</option>
                <option value="cancelled">Annulées</option>
              </select>
            </div>
          </div>

          {upgradeLoading ? (
            <div className="flex justify-center py-12">
              <Spinner size={32} />
            </div>
          ) : upgradeRequests.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">Aucune demande d'upgrade</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {['Établissement', 'Changement de plan', 'Message', 'Statut', 'Date', ''].map(h => (
                      <th key={h} className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {upgradeRequests.map(req => {
                    const st = REQUEST_STATUS_STYLES[req.status] || REQUEST_STATUS_STYLES.pending;
                    return (
                      <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4">
                          <p className="font-medium text-gray-900">{req.etablissement?.nom || '–'}</p>
                          <p className="text-xs text-gray-400">{req.etablissement?.email || ''}</p>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">{req.current_plan?.display_name || '–'}</span>
                            <span className="text-gray-400">→</span>
                            <span className="font-semibold text-indigo-600">{req.requested_plan?.display_name || '–'}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-500 max-w-[220px]">
                          {req.message || <span className="text-gray-300">–</span>}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${st.bg} ${st.text}`}>
                            {req.status === 'pending' && <AlertTriangle className="w-3 h-3" />}
                            {req.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                            {req.status === 'rejected' && <XCircle className="w-3 h-3" />}
                            {st.label}
                          </span>
                          {req.admin_notes && (
                            <p className="text-xs text-gray-400 mt-1 max-w-[180px] truncate" title={req.admin_notes}>
                              {req.admin_notes}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4 text-gray-500">
                          {new Date(req.created_at).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          {req.status === 'pending' ? (
                            <div className="flex gap-2 justify-end">
                              <Button
                                onClick={() => openRespondModal(req, 'approved')}
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 shadow-sm"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Approuver
                              </Button>
                              <Button
                                onClick={() => openRespondModal(req, 'rejected')}
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-200 hover:bg-red-50 h-8"
                              >
                                <XCircle className="w-3.5 h-3.5 mr-1.5" /> Rejeter
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">
                              {req.responded_at ? new Date(req.responded_at).toLocaleDateString('fr-FR') : '–'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Pagination
                currentPage={upgradePage}
                totalPages={upgradePagination?.last_page || 1}
                onPageChange={setUpgradePage}
                totalItems={upgradePagination?.total}
                itemName="demandes"
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Plans ── */}
      {plans.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Plans d'abonnement</h2>
          <div className="grid md:grid-cols-2 gap-5">
            {plans.map(plan => {
              const isPopular = plan.is_popular;
              return (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-xl border-2 p-6 transition-shadow hover:shadow-lg ${
                    isPopular ? 'border-indigo-400' : 'border-gray-200'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 right-6">
                      <span className="inline-flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                        <Sparkles className="w-3 h-3" /> Populaire
                      </span>
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{plan.display_name}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">{plan.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-gray-900">{plan.price_monthly?.toLocaleString()} <span className="text-sm font-normal text-gray-500">Ar</span></p>
                      <p className="text-xs text-gray-400">/mois</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Modules</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(plan.enabled_modules || []).filter(mod => isModuleVisibleInPlan(plan, mod)).map(mod => ( // AFFICHAGE UNIQUEMENT
                          <span key={mod.module_key} className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md">
                            <CheckCircle2 className="w-3 h-3" /> {mod.module_name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Limites</p>
                        <button
                          onClick={() => openEditModal(plan)}
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                        >
                          Modifier
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600">
                        <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-gray-400" /> Patients : {plan.limits?.max_patients || 'Illimité'}</span>
                        <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-gray-400" /> Personnel : {plan.limits?.max_staff || 'Illimité'}</span>
                        <span className="flex items-center gap-1.5"><Package className="w-3.5 h-3.5 text-gray-400" /> Sites : {plan.limits?.max_locations || 1}</span>
                        <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-gray-400" /> Stockage : {plan.limits?.max_storage_mb ? `${plan.limits.max_storage_mb} Mo` : 'Illimité'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Table des abonnements avec filtrage complet et pagination ── */}
      <section>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          {/* En-tête de la carte */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Abonnements des établissements</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {pagination?.total ?? subscriptions.length} abonnement(s) enregistré(s)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, email, ville, plan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-64 pl-9 h-9 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Onglets de filtrage rapide (Quick Tabs) */}
          <div className="px-6 pt-3 pb-0 border-b border-gray-100 bg-white">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'Tous', count: counts?.total ?? pagination?.total ?? subscriptions.length },
                { id: 'active', label: 'Actifs', count: counts?.active, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
                { id: 'trial', label: 'En essai', count: counts?.trial, color: 'text-blue-700 bg-blue-50 border-blue-200' },
                { id: 'past_due', label: 'En retard', count: counts?.past_due, color: 'text-amber-700 bg-amber-50 border-amber-200' },
                { id: 'expired', label: 'Expirés', count: counts?.expired, color: 'text-rose-700 bg-rose-50 border-rose-200' },
                { id: 'cancelled', label: 'Annulés', count: counts?.cancelled, color: 'text-gray-700 bg-gray-50 border-gray-200' },
              ].map(tab => {
                const isActive = quickTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleQuickTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && tab.count !== null && (
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-indigo-700 text-white' : 'bg-gray-200 text-gray-700'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Grille de filtres avancés ── */}
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {/* Statut d'abonnement */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">État abonnement</label>
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setQuickTab('custom'); }}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="">Tous les états</option>
                  <option value="active">Actif</option>
                  <option value="trial">Période d'essai</option>
                  <option value="past_due">En retard</option>
                  <option value="expired">Expiré</option>
                  <option value="cancelled">Annulé</option>
                  <option value="on_hold">En pause</option>
                </select>
              </div>

              {/* Plan */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Plan</label>
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="">Tous les plans</option>
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.display_name || p.name}</option>
                  ))}
                </select>
              </div>

              {/* Cycle de facturation */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Cycle de facturation</label>
                <select
                  value={cycleFilter}
                  onChange={(e) => setCycleFilter(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="">Tous les cycles</option>
                  <option value="monthly">Mensuel</option>
                  <option value="yearly">Annuel</option>
                </select>
              </div>

              {/* Établissement spécifique */}
              {/* <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Établissement</label>
                <select
                  value={etabFilter}
                  onChange={(e) => setEtabFilter(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="">Tous les établissements</option>
                  {etablissements.map(e => (
                    <option key={e.id} value={e.id}>{e.nom}</option>
                  ))}
                </select>
              </div> */}

              {/* Tri */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Trier par</label>
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [s, o] = e.target.value.split('-');
                    setSortBy(s);
                    setSortOrder(o);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="created_at-desc">Plus récents d'abord</option>
                  <option value="created_at-asc">Plus anciens d'abord</option>
                  <option value="starts_at-desc">Date début (récente)</option>
                  <option value="starts_at-asc">Date début (ancienne)</option>
                  <option value="ends_at-asc">Expiration prochaine</option>
                  <option value="status-asc">Statut (A → Z)</option>
                </select>
              </div>
            </div>

            {/* Badges de filtres actifs */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-200/60">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Filter className="w-3 h-3 text-indigo-600" /> Filtres actifs :
                </span>
                {searchDebounce && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    Recherche : {searchDebounce}
                    <button onClick={() => { setSearch(''); setSearchDebounce(''); }} className="hover:text-indigo-900 ml-0.5">×</button>
                  </span>
                )}
                {statusFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    Statut : {{ active: 'Actif', trial: 'Essai', past_due: 'En retard', expired: 'Expiré', cancelled: 'Annulé', on_hold: 'En pause' }[statusFilter] || statusFilter}
                    <button onClick={() => setStatusFilter('')} className="hover:text-indigo-900 ml-0.5">×</button>
                  </span>
                )}
                {planFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    Plan : {plans.find(p => String(p.id) === String(planFilter))?.display_name || planFilter}
                    <button onClick={() => setPlanFilter('')} className="hover:text-indigo-900 ml-0.5">×</button>
                  </span>
                )}
                {cycleFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    Cycle : {cycleFilter === 'monthly' ? 'Mensuel' : 'Annuel'}
                    <button onClick={() => setCycleFilter('')} className="hover:text-indigo-900 ml-0.5">×</button>
                  </span>
                )}
                {etabFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    Établissement : {etablissements.find(e => String(e.id) === String(etabFilter))?.nom || etabFilter}
                    <button onClick={() => setEtabFilter('')} className="hover:text-indigo-900 ml-0.5">×</button>
                  </span>
                )}
                {(sortBy !== 'created_at' || sortOrder !== 'desc') && (
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    Tri : {sortBy} ({sortOrder})
                    <button onClick={() => { setSortBy('created_at'); setSortOrder('desc'); }} className="hover:text-indigo-900 ml-0.5">×</button>
                  </span>
                )}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Spinner size={32} />
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">Aucun abonnement trouvé</p>
              {hasActiveFilters && (
                <>
                  <p className="text-sm text-gray-400 mt-1">Aucun abonnement ne correspond aux filtres appliqués.</p>
                </>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs">
                    <th className="text-left py-3.5 px-4 font-semibold text-gray-600">Établissement</th>
                    <th className="text-left py-3.5 px-4 font-semibold text-gray-600">Plan</th>
                    <th className="text-left py-3.5 px-4 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('status')}
                        className="inline-flex items-center gap-1 hover:text-indigo-600 transition-colors"
                      >
                        <span>Statut</span>
                        {sortBy === 'status' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-left py-3.5 px-4 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('billing_cycle')}
                        className="inline-flex items-center gap-1 hover:text-indigo-600 transition-colors"
                      >
                        <span>Cycle</span>
                        {sortBy === 'billing_cycle' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-left py-3.5 px-4 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('starts_at')}
                        className="inline-flex items-center gap-1 hover:text-indigo-600 transition-colors"
                      >
                        <span>Début</span>
                        {sortBy === 'starts_at' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-left py-3.5 px-4 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('ends_at')}
                        className="inline-flex items-center gap-1 hover:text-indigo-600 transition-colors"
                      >
                        <span>Fin</span>
                        {sortBy === 'ends_at' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-right py-3.5 px-4 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {subscriptions.map(sub => (
                    <tr key={sub.id} className="group hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
                            <Building2 className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{sub.etablissement?.nom || '–'}</p>
                            <p className="text-xs text-gray-400">{sub.etablissement?.email || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-900">{sub.plan?.display_name || '–'}</span>
                      </td>
                      <td className="py-4 px-4"><StatusBadge status={sub.status} /></td>
                      <td className="py-4 px-4 text-gray-600 capitalize">{sub.billing_cycle === 'monthly' ? 'Mensuel' : 'Annuel'}</td>
                      <td className="py-4 px-4 text-gray-500">{sub.starts_at ? new Date(sub.starts_at).toLocaleDateString('fr-FR') : '–'}</td>
                      <td className="py-4 px-4 text-gray-500">{sub.ends_at ? new Date(sub.ends_at).toLocaleDateString('fr-FR') : '–'}</td>
                      <td className="py-4 px-4 text-right">
                        {sub.status !== 'cancelled' && sub.status !== 'expired' ? (
                          <Button onClick={() => handleCancel(sub.id)} variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50 h-8">
                            <Ban className="w-3.5 h-3.5 mr-1.5" /> Annuler
                          </Button>
                        ) : (
                          <Button onClick={() => handleRenew(sub.id)} size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 shadow-sm">
                            <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Renouveler
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* ── Pagination ── */}
              <Pagination
                currentPage={page}
                totalPages={pagination?.last_page || 1}
                onPageChange={setPage}
                disabled={loading}
                totalItems={pagination?.total ?? subscriptions.length}
                itemName="abonnements"
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Edit Plan Modal ── */}
      {showEditModal && editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowEditModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Package className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Modifier le plan</h2>
                <p className="text-sm text-gray-500">{editingPlan.display_name}</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* ── Informations ── */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Informations</p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom d'affichage</label>
                  <Input
                    type="text"
                    value={editPlanForm.display_name ?? ''}
                    onChange={(e) => handlePlanTextChange('display_name', e.target.value)}
                    className="w-full h-10"
                  />
                </div>
              </div>

              {/* ── Prix ── */}
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Prix</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Prix mensuel (Ar)</label>
                    <Input
                      type="number"
                      min="0"
                      value={editPlanForm.price_monthly ?? ''}
                      onChange={(e) => handlePlanFieldChange('price_monthly', e.target.value)}
                      className="w-full h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Prix annuel (Ar)</label>
                    <Input
                      type="number"
                      min="0"
                      value={editPlanForm.price_yearly ?? ''}
                      onChange={(e) => handlePlanFieldChange('price_yearly', e.target.value)}
                      className="w-full h-10"
                    />
                  </div>
                </div>
              </div>

              {/* ── Limites ── */}
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Limites</p>
                <div className="space-y-4">
                  {[
                    { key: 'max_patients', label: 'Patients max' },
                    { key: 'max_staff', label: 'Personnel max' },
                    { key: 'max_locations', label: 'Si--tes max' },
                    { key: 'max_storage_mb', label: 'Stockage (Mo) max' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
                      <div className="flex items-center gap-3">
                        <Input
                          type="number"
                          min="0"
                          placeholder="Illimité"
                          value={editPlanForm[field.key] ?? ''}
                          onChange={(e) => handlePlanFieldChange(field.key, e.target.value)}
                          className="flex-1 h-10"
                        />
                        <label className="flex items-center gap-1.5 text-sm text-gray-500 whitespace-nowrap cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editPlanForm[field.key] === null}
                            onChange={(e) => {
                              if (e.target.checked) {
                                handlePlanFieldChange(field.key, null);
                              }
                            }}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          Illimité
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Modules ── */}
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Modules</p>
                <div className="space-y-2">
                  {(editingPlan.module_accesses || []).map(mod => {
                    const isToggling = togglingModule === mod.id;
                    return (
                      <div key={mod.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{mod.module_name}</p>
                          <p className="text-xs text-gray-400">{mod.module_key}</p>
                        </div>
                        <button
                          onClick={() => handleToggleModule(editingPlan.id, mod.id)}
                          disabled={isToggling}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                            mod.is_enabled ? 'bg-indigo-600' : 'bg-gray-300'
                          }`}
                        >
                          {isToggling ? (
                            <div className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                          ) : (
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition-transform ${
                                mod.is_enabled ? 'translate-x-[22px]' : 'translate-x-[2px]'
                              }`}
                            />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => { setShowEditModal(false); setEditingPlan(null); }}
                  className="h-11 px-6"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSavePlan}
                  disabled={savingPlan}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white h-11 px-6 shadow-sm"
                >
                  {savingPlan ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                  )}
                  Enregistrer
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Assign Modal ── */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Crown className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Assigner un plan</h2>
                <p className="text-sm text-gray-500">Choisissez l'établissement et le plan</p>
              </div>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Établissement</label>
                <select
                  value={assignForm.etablissement_id}
                  onChange={(e) => setAssignForm(f => ({ ...f, etablissement_id: e.target.value }))}
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="">Sélectionner un établissement...</option>
                  {etablissements.map(etab => (
                    <option key={etab.id} value={etab.id}>{etab.nom} ({etab.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Plan</label>
                <select
                  value={assignForm.subscription_plan_id}
                  onChange={(e) => setAssignForm(f => ({ ...f, subscription_plan_id: e.target.value }))}
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="">Sélectionner un plan...</option>
                  {plans.map(plan => (
                    <option key={plan.id} value={plan.id}>{plan.display_name} — {plan.price_monthly?.toLocaleString()} Ar/mois</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cycle de facturation</label>
                <div className="grid grid-cols-2 gap-3">
                  {['monthly', 'yearly'].map(cycle => (
                    <button
                      key={cycle}
                      type="button"
                      onClick={() => setAssignForm(f => ({ ...f, billing_cycle: cycle }))}
                      className={`h-11 rounded-lg border-2 text-sm font-medium transition-all ${
                        assignForm.billing_cycle === cycle
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {cycle === 'monthly' ? 'Mensuel' : 'Annuel'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowAssignModal(false)} className="h-11 px-6">
                  Annuler
                </Button>
                <Button onClick={handleAssign} className="bg-indigo-600 hover:bg-indigo-700 text-white h-11 px-6 shadow-sm">
                  <Plus className="w-4 h-4 mr-2" /> Assigner
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ── Respond Upgrade Modal ── */}
      {respondTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setRespondTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${respondTarget.action === 'approved' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                {respondTarget.action === 'approved'
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  : <XCircle className="w-5 h-5 text-red-600" />}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {respondTarget.action === 'approved' ? 'Approuver la demande' : 'Rejeter la demande'}
                </h2>
                <p className="text-sm text-gray-500">
                  {respondTarget.request.etablissement?.nom || ''} — {respondTarget.request.current_plan?.display_name} → {respondTarget.request.requested_plan?.display_name}
                </p>
              </div>
            </div>

            {respondTarget.request.message && (
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Message de l'établissement</p>
                <p className="text-sm text-gray-700">« {respondTarget.request.message} »</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {respondTarget.action === 'approved' ? 'Note (optionnel)' : 'Motif du rejet (optionnel)'}
                </label>
                <textarea
                  value={respondNotes}
                  onChange={(e) => setRespondNotes(e.target.value)}
                  rows={4}
                  placeholder="Cette note sera visible par l'établissement..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setRespondTarget(null)} className="h-11 px-6">
                  Annuler
                </Button>
                <Button
                  onClick={handleRespond}
                  disabled={responding}
                  className={`h-11 px-6 shadow-sm text-white ${
                    respondTarget.action === 'approved'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {responding ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    respondTarget.action === 'approved'
                      ? <CheckCircle2 className="w-4 h-4 mr-2" />
                      : <XCircle className="w-4 h-4 mr-2" />
                  )}
                  {respondTarget.action === 'approved' ? "Approuver l'upgrade" : 'Rejeter la demande'}
                </Button>
              </div>
              {respondTarget.action === 'approved' && (
                <p className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                  L'établissement sera immédiatement basculé vers le plan {respondTarget.request.requested_plan?.display_name} après approbation.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
