import { useState, useEffect } from 'react';
import { apiService as api } from '../services/api.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import { CreditCard, Users, Package, CheckCircle2, XCircle, AlertTriangle, Search, ChevronLeft, ChevronRight, Crown } from 'lucide-react';

export default function SubscriptionsManagementPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [etablissements, setEtablissements] = useState([]);
  const [assignForm, setAssignForm] = useState({
    etablissement_id: '',
    subscription_plan_id: '',
    billing_cycle: 'monthly',
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subsRes, plansRes, statsRes, etabRes] = await Promise.all([
        api.subscriptions.getAll({ page, search, per_page: 20 }),
        api.subscriptions.getPlans(),
        api.subscriptions.getStats(),
        api.get('/admin/etablissements?per_page=100'),
      ]);
      setSubscriptions(subsRes.data.data?.data || subsRes.data.data || []);
      setPagination(subsRes.data.data?.pagination || null);
      setPlans(plansRes.data.data || []);
      setStats(statsRes.data.data || null);
      setEtablissements(etabRes.data.data?.data || etabRes.data.data || []);
    } catch (err) {
      toast.error('Erreur chargement données');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setPage(1);
    setLoading(true);
    try {
      const res = await api.subscriptions.getAll({ search, page: 1, per_page: 20 });
      setSubscriptions(res.data.data?.data || res.data.data || []);
      setPagination(res.data.data?.pagination || null);
    } catch { toast.error('Erreur recherche'); }
    finally { setLoading(false); }
  };

  const handleAssign = async () => {
    if (!assignForm.etablissement_id || !assignForm.subscription_plan_id) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    try {
      const res = await api.subscriptions.assign(assignForm);
      if (res.data.success) {
        toast.success(res.data.message);
        setShowAssignModal(false);
        setAssignForm({ etablissement_id: '', subscription_plan_id: '', billing_cycle: 'monthly' });
        loadData();
      }
    } catch { toast.error('Erreur assignation plan'); }
  };

  const handleCancel = async (id) => {
    if (!confirm('Annuler cet abonnement ?')) return;
    try {
      await api.subscriptions.cancel(id);
      toast.success('Abonnement annulé');
      loadData();
    } catch { toast.error('Erreur'); }
  };

  const handleRenew = async (id) => {
    try {
      await api.subscriptions.renew(id);
      toast.success('Abonnement renouvelé');
      loadData();
    } catch { toast.error('Erreur'); }
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-800 border-green-200',
      trial: 'bg-blue-100 text-blue-800 border-blue-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
      expired: 'bg-red-100 text-red-800 border-red-200',
      past_due: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };
    const labels = {
      active: 'Actif', trial: 'Essai', cancelled: 'Annulé', expired: 'Expiré', past_due: 'En retard',
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status === 'active' && <CheckCircle2 className="w-3 h-3 mr-1" />}
        {status === 'trial' && <AlertTriangle className="w-3 h-3 mr-1" />}
        {status === 'expired' && <XCircle className="w-3 h-3 mr-1" />}
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des abonnements</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les plans et abonnements des établissements</p>
        </div>
        <Button onClick={() => setShowAssignModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white">
          <Crown className="w-4 h-4 mr-2" /> Assigner un plan
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100"><CreditCard className="w-5 h-5 text-blue-600" /></div>
              <div>
                <p className="text-2xl font-bold">{stats.active_subscriptions || 0}</p>
                <p className="text-xs text-gray-500">Abonnements actifs</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100"><Users className="w-5 h-5 text-green-600" /></div>
              <div>
                <p className="text-2xl font-bold">{stats.trial_subscriptions || 0}</p>
                <p className="text-xs text-gray-500">En période d'essai</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100"><XCircle className="w-5 h-5 text-red-600" /></div>
              <div>
                <p className="text-2xl font-bold">{stats.expired_subscriptions || 0}</p>
                <p className="text-xs text-gray-500">Expirés</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-teal-100"><Package className="w-5 h-5 text-teal-600" /></div>
              <div>
                <p className="text-2xl font-bold">{stats.total_plans || 0}</p>
                <p className="text-xs text-gray-500">Plans disponibles</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Plans overview */}
      {plans.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plans.map(plan => (
            <Card key={plan.id} className={`border-2 ${plan.is_popular ? 'border-teal-400' : 'border-gray-200'}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.display_name}</CardTitle>
                  {plan.is_popular && <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full font-medium">Populaire</span>}
                </div>
                <p className="text-sm text-gray-500">{plan.description}</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-2xl font-bold">{plan.price_monthly?.toLocaleString()} Ar</span>
                  <span className="text-sm text-gray-500">/mois</span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-600 mb-1">Modules inclus ({plan.enabled_modules?.length || 0}) :</p>
                  <div className="flex flex-wrap gap-1">
                    {(plan.enabled_modules || []).map(mod => (
                      <span key={mod.module_key} className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                        {mod.module_name}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs font-medium text-gray-600 mt-2 mb-1">Limites :</p>
                  <div className="grid grid-cols-2 gap-1 text-xs text-gray-500">
                    <span>Patients: {plan.limits?.max_patients || '∞'}</span>
                    <span>Personnel: {plan.limits?.max_staff || '∞'}</span>
                    <span>Sites: {plan.limits?.max_locations || 1}</span>
                    <span>Stockage: {plan.limits?.max_storage_mb ? `${plan.limits.max_storage_mb} Mo` : '∞'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Subscriptions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Abonnements des établissements</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-64"
              />
              <Button onClick={handleSearch} size="icon" className="bg-gray-100 hover:bg-gray-200">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
            </div>
          ) : subscriptions.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Aucun abonnement trouvé</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Établissement</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Plan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Statut</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Cycle</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Début</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Fin</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map(sub => (
                    <tr key={sub.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-medium">{sub.etablissement?.nom}</p>
                        <p className="text-xs text-gray-400">{sub.etablissement?.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium">{sub.plan?.display_name || '-'}</span>
                      </td>
                      <td className="py-3 px-4">{getStatusBadge(sub.status)}</td>
                      <td className="py-3 px-4 text-gray-600 capitalize">{sub.billing_cycle}</td>
                      <td className="py-3 px-4 text-gray-600">{sub.starts_at ? new Date(sub.starts_at).toLocaleDateString() : '-'}</td>
                      <td className="py-3 px-4 text-gray-600">{sub.ends_at ? new Date(sub.ends_at).toLocaleDateString() : '-'}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-1">
                          {sub.status !== 'cancelled' && sub.status !== 'expired' ? (
                            <Button onClick={() => handleCancel(sub.id)} variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                              Annuler
                            </Button>
                          ) : (
                            <Button onClick={() => handleRenew(sub.id)} size="sm" className="bg-teal-600 hover:bg-teal-700 text-white">
                              Renouveler
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pagination && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-gray-500">
                    Page {pagination.current_page || page} sur {pagination.last_page || 1}
                  </p>
                  <div className="flex gap-1">
                    <Button onClick={() => { setPage(p => Math.max(1, p - 1)); }} disabled={page <= 1} variant="outline" size="sm">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => { setPage(p => p + 1); }} disabled={page >= (pagination.last_page || 1)} variant="outline" size="sm">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Plan Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6">
            <h2 className="text-lg font-bold mb-4">Assigner un plan d'abonnement</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Établissement</label>
                <select
                  value={assignForm.etablissement_id}
                  onChange={(e) => setAssignForm(f => ({ ...f, etablissement_id: e.target.value }))}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
                >
                  <option value="">Sélectionner...</option>
                  {etablissements.map(etab => (
                    <option key={etab.id} value={etab.id}>{etab.nom} ({etab.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plan</label>
                <select
                  value={assignForm.subscription_plan_id}
                  onChange={(e) => setAssignForm(f => ({ ...f, subscription_plan_id: e.target.value }))}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
                >
                  <option value="">Sélectionner...</option>
                  {plans.map(plan => (
                    <option key={plan.id} value={plan.id}>{plan.display_name} - {plan.price_monthly?.toLocaleString()} Ar/mois</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cycle de facturation</label>
                <select
                  value={assignForm.billing_cycle}
                  onChange={(e) => setAssignForm(f => ({ ...f, billing_cycle: e.target.value }))}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm"
                >
                  <option value="monthly">Mensuel</option>
                  <option value="yearly">Annuel</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowAssignModal(false)}>Annuler</Button>
                <Button onClick={handleAssign} className="bg-teal-600 hover:bg-teal-700 text-white">
                  Assigner le plan
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}