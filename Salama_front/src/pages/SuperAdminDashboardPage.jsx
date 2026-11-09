import Pagination from '../components/ui/Pagination.jsx';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService.js';
import authService from '../services/authService.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import {
  Building2, Users, Settings, ArrowLeft, Hash, Activity,
  Plus, Pencil, Power, KeyRound, Search, RefreshCw, Eye, EyeOff, CreditCard, LogOut, Trash2, AlertTriangle, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Spinner } from '../components/ui/Spinner.jsx';
import { Filter, ArrowUpDown, ArrowUp, ArrowDown, MapPin, X } from 'lucide-react';

const initialEtabForm = {
  nom: '', email: '', telephone: '', adresse: '', ville: '',
  admin_nom: '', admin_prenom: '', admin_email: '',
  password: '', password_confirmation: '',
};

// Composant modal de confirmation
function ConfirmActionModal({ action, onConfirm, onCancel }) {
  if (!action) return null;

  const messages = {
    enable:     `Activer "${action.etablissementNom}" ? L'établissement pourra à nouveau se connecter et accéder au système.`,
    disable:    `Désactiver "${action.etablissementNom}" ? L'établissement sera déconnecté immédiatement.`,
    reset:      `Réinitialiser le mot de passe de "${action.etablissementNom}" ? L'établissement devra se reconnecter.`,
    abonnement: `Modifier l'abonnement de "${action.etablissementNom}" ? L'établissement sera déconnecté pour appliquer les changements.`,
  };

  const isEnable = action.type === 'enable';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Confirmation requise</h3>
        <p className="text-gray-600 mb-6">{messages[action.type] || `Confirmer l'action sur "${action.etablissementNom}" ?`}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
            Annuler
          </button>
          <button onClick={onConfirm}
            className={`px-4 py-2 text-white rounded-lg transition-colors ${
              isEnable ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
            }`}>
            {isEnable ? 'Activer' : 'Confirmer'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Modale de suppression DÉFINITIVE : exige la saisie du nom exact
function DeleteEtablissementModal({ etablissement, confirmText, setConfirmText, loading, onConfirm, onCancel }) {
  if (!etablissement) return null;

  const name = etablissement.nom || '';
  const match = confirmText.trim() === name;
  const impact = [
    { label: 'Personnel', value: etablissement.personnel_count ?? 0 },
    { label: 'Patients', value: etablissement.patient_count ?? 0 },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2 rounded-full bg-red-100 flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Supprimer définitivement</h3>
            <p className="text-sm text-gray-600 mt-1">
              Vous êtes sur le point de supprimer l'établissement
              <span className="font-semibold text-gray-900"> {name}</span>.
            </p>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <p className="text-sm font-medium text-red-800 mb-1">Cette action est irréversible :</p>
          <ul className="text-sm text-red-700 space-y-0.5 list-disc list-inside">
            <li>L'établissement et son compte seront supprimés définitivement</li>
            <li>Tout son personnel perdra son accès (identifiants révoqués)</li>
            <li>Ses abonnements, mouvements de stock et données associées seront supprimés</li>
            <li className="font-medium">Si vous souhaitez plutôt le suspendre, utilisez « Désactiver »</li>
          </ul>
          {impact.some(i => i.value > 0) && (
            <p className="text-sm text-red-700 mt-2 pt-2 border-t border-red-200">
              Éléments concernés :{' '}
              {impact.filter(i => i.value > 0).map(i => `${i.value} ${i.label.toLowerCase()}`).join(', ')}
            </p>
          )}
        </div>

        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pour confirmer, saisissez <span className="font-mono font-semibold">{name}</span>
        </label>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={name}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
          autoFocus
        />

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={!match || loading}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Suppression...' : 'Supprimer définitivement'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Convertit la période de création choisie en intervalle [début, fin] (AAAA-MM-JJ)
function computeCreatedRange(period, debut, fin) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const toISO = (d) => d.toISOString().slice(0, 10);
  switch (period) {
    case 'today':
      return { created_debut: toISO(today), created_fin: toISO(today) };
    case 'week': {
      const d = new Date(today);
      d.setDate(today.getDate() - today.getDay());
      return { created_debut: toISO(d), created_fin: toISO(today) };
    }
    case 'month': {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      return { created_debut: toISO(d), created_fin: toISO(today) };
    }
    case 'custom':
      return { created_debut: debut || '', created_fin: fin || '' };
    default:
      return { created_debut: '', created_fin: '' };
  }
}

export default function SuperAdminDashboardPage() {
  const { logout } = useAuth();
  const [stats, setStats]           = useState(null);
  const [etablissements, setEtablissements] = useState([]);
  const [loadingStats, setLoadingStats]     = useState(true);
  const [loadingEtab, setLoadingEtab]       = useState(true);
  const [search, setSearch]                 = useState('');
  const [searchDebounce, setSearchDebounce] = useState('');
  const [statusFilter, setStatusFilter]     = useState('');   
  const [planFilter, setPlanFilter]         = useState('');   
  const [subStatusFilter, setSubStatusFilter] = useState(''); 
  const [villeFilter, setVilleFilter]       = useState('');   
  const [villes, setVilles]                 = useState([]);   
  const [counts, setCounts]                 = useState(null); 
  const [quickTab, setQuickTab]             = useState('all'); 
  const [sortBy, setSortBy]                 = useState('created_at'); 
  const [sortOrder, setSortOrder]           = useState('desc'); 
  const [perPage, setPerPage]               = useState(10);   // Max 10 par page
  const [createdPeriod, setCreatedPeriod]   = useState('all'); 
  const [createdDebut, setCreatedDebut]     = useState('');
  const [createdFin, setCreatedFin]         = useState('');
  const [page, setPage]                     = useState(1);
  const [pagination, setPagination]         = useState(null);
  const [plans, setPlans]                   = useState([]);
  const navigate = useNavigate();
  const [showLogin, setShowLogin]           = useState(false);
  const [loginForm, setLoginForm]           = useState({ email: '', password: '' });
  const [loginLoading, setLoginLoading]     = useState(false);

const [isLoggedIn, setIsLoggedIn] = useState(false);
  // Modals
  const [modalMode, setModalMode]         = useState(null); // 'create' | 'edit'
  const [selectedEtab, setSelectedEtab]   = useState(null);
  const [etabForm, setEtabForm]           = useState(initialEtabForm);
  const [etabErrors, setEtabErrors]       = useState({});
  const [submitting, setSubmitting]       = useState(false);
  const [confirmToggle, setConfirmToggle] = useState(null);
  const [confirmReset, setConfirmReset]   = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [resetPwd, setResetPwd]           = useState('');
  const [resetPwdConfirm, setResetPwdConfirm] = useState('');
  const [showPwd, setShowPwd]             = useState(false);
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [showResetPwdConfirm, setShowResetPwdConfirm] = useState(false);

  // ── Chargement ─────────────────────────────────────────────────────────
  const loadStats = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await apiService.get('/admin/stats');
      if (res.success) setStats(res.data);
    } catch {} finally { setLoadingStats(false); }
  }, [isLoggedIn]);

      // ── Filtres : état actif + réinitialisation ──
  const hasActiveFilters = Boolean(
    searchDebounce ||
    statusFilter !== '' ||
    planFilter ||
    subStatusFilter ||
    villeFilter ||
    (createdPeriod && createdPeriod !== 'all') ||
    sortBy !== 'created_at' ||
    sortOrder !== 'desc' ||
    quickTab !== 'all'
  );

  const resetFilters = () => {
    setSearch('');
    setSearchDebounce('');
    setStatusFilter('');
    setPlanFilter('');
    setSubStatusFilter('');
    setVilleFilter('');
    setCreatedPeriod('all');
    setCreatedDebut('');
    setCreatedFin('');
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
      setSubStatusFilter('');
    } else if (tab === 'actifs') {
      setStatusFilter('1');
      setSubStatusFilter('');
    } else if (tab === 'inactifs') {
      setStatusFilter('0');
      setSubStatusFilter('');
    } else if (tab === 'avec_abo') {
      setStatusFilter('');
      setSubStatusFilter('active');
    } else if (tab === 'sans_abo') {
      setStatusFilter('');
      setSubStatusFilter('none');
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

  const loadEtablissements = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoadingEtab(true);
    try {
      const { created_debut, created_fin } = computeCreatedRange(createdPeriod, createdDebut, createdFin);
      const res = await apiService.getEtablissements({
        page,
        per_page: 10,
        search: searchDebounce || undefined,
        is_active: statusFilter !== '' ? statusFilter : undefined,
        subscription_status: subStatusFilter || undefined,
        plan: planFilter || undefined,
        ville: villeFilter || undefined,
        date_debut: created_debut || undefined,
        date_fin: created_fin || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      if (res.success) {
        setEtablissements(res.data || []);
        if (res.villes && Array.isArray(res.villes)) {
          setVilles(res.villes);
        }
        if (res.counts) {
          setCounts(res.counts);
        }
        if (res.total !== undefined) {
          setPagination({
            current_page: res.current_page || page,
            last_page: res.last_page || 1,
            total: res.total,
          });
        } else {
          setPagination(null);
        }
      } else toast.error(res.message || 'Erreur de chargement');
    } catch { toast.error('Erreur de chargement des établissements'); }
    finally { setLoadingEtab(false); }
  }, [searchDebounce, statusFilter, planFilter, subStatusFilter, villeFilter, createdPeriod, createdDebut, createdFin, sortBy, sortOrder, page, isLoggedIn]);


  // Liste des plans (pour le filtre "type d'abonnement")
  const loadPlans = useCallback(async () => {
    try {
      const res = await apiService.get('/admin/subscriptions/plans');
      if (res.success) setPlans(res.data || []);
    } catch { /* sans plans, le filtre plan reste vide */ }
  }, []);

  // Recherche textuelle : rechargement automatique sans recharger la page (anti-rebond 350 ms)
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

  useEffect(() => { setPage(1); }, [statusFilter, planFilter, subStatusFilter, villeFilter, createdPeriod, createdDebut, createdFin, sortBy, sortOrder]);

  useEffect(() => {
    const token = authService.getToken();
    if (!token) {
      setIsLoggedIn(false);
      navigate('/tritor52/login', { replace: true });
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  // Rechargement des établissements à chaque changement de filtre / page / recherche
  useEffect(() => {
    loadEtablissements();
  }, [loadEtablissements]);

  

  // ── Login Super Admin ─────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const result = await authService.login(loginForm);
      if (result.success) {
        setIsLoggedIn(true);  // ← déjà présent
        setShowLogin(false);
        toast.success('Connexion réussie');
        // ✅ Ajouter ce reload pour forcer le rechargement des données
        loadStats();
        loadEtablissements();
      } else {
        toast.error(result.message || 'Erreur de connexion');
      }
    } catch (error) {
      toast.error('Erreur de connexion');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erreur de déconnexion SuperAdmin:', error);
    } finally {
      setIsLoggedIn(false);
      setStats(null);
      setEtablissements([]);
      toast.success('Déconnexion réussie');
      navigate('/tritor52/login', { replace: true });
    }
  };

  // ── Création / Édition établissement ───────────────────────────────────
  const openCreate = () => { setSelectedEtab(null); setEtabForm(initialEtabForm); setEtabErrors({}); setModalMode('create'); };
  const openEdit = (e) => {
    setSelectedEtab(e);
    setEtabForm({ nom: e.nom, email: e.email || '', telephone: e.telephone || '', adresse: e.adresse || '', ville: e.ville || '', password: '', password_confirmation: '' });
    setEtabErrors({});
    setModalMode('edit');
  };
  const closeModal = () => { setModalMode(null); setSelectedEtab(null); setEtabForm(initialEtabForm); setEtabErrors({}); };
  const handleFormChange = (field, value) => {
    setEtabForm(prev => ({ ...prev, [field]: value }));
    if (etabErrors[field]) setEtabErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!etabForm.nom?.trim()) newErrors.nom = "Le nom de l'établissement est obligatoire";
    if (modalMode === 'create') {
      if (!etabForm.admin_email?.trim() && !etabForm.email?.trim()) {
        newErrors.admin_email = "L'email de l'administrateur est obligatoire";
      }
      if (!etabForm.password) newErrors.password = 'Le mot de passe est obligatoire';
      else if (etabForm.password.length < 6) newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      if (!etabForm.password_confirmation) newErrors.password_confirmation = 'La confirmation du mot de passe est obligatoire';
      if (etabForm.password !== etabForm.password_confirmation) newErrors.password_confirmation = 'Les mots de passe ne correspondent pas';
    }
    if (Object.keys(newErrors).length > 0) {
      setEtabErrors(newErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    setEtabErrors({});
    setSubmitting(true);
    try {
      let res;
      if (modalMode === 'create') {
        res = await apiService.createAdminEtablissement(etabForm);
      } else {
        const { password, password_confirmation, ...data } = etabForm;
        res = await apiService.updateEtablissement(selectedEtab.id, data);
      }
      if (res.success) {
        toast.success(res.message || 'Opération réussie');
        closeModal(); loadEtablissements(); loadStats();
      } else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur lors de l\'opération'); }
    finally { setSubmitting(false); }
  };

  // ── Toggle actif ───────────────────────────────────────────────────────
  const handleToggle = async (id) => {
    const etablissement = etablissements.find(e => e.id === id);
    if (!etablissement) return;

    const isCurrentlyActive = !!etablissement.is_active;

    setConfirmAction({
      type: isCurrentlyActive ? 'disable' : 'enable',
      etablissementId: etablissement.id,
      etablissementNom: etablissement.nom,
      callback: async () => {
        try {
          const res = await apiService.toggleEtablissementActive(etablissement.id);
          if (res.success) {
            toast.success(res.message || (isCurrentlyActive ? 'Établissement désactivé' : 'Établissement activé'));
            setConfirmAction(null);
            await loadEtablissements();
            await loadStats();
          } else {
            toast.error(res.message || 'Erreur lors de la modification');
            setConfirmAction(null);
          }
        } catch (err) {
          toast.error('Erreur lors de la modification');
          setConfirmAction(null);
        }
      }
    });
  };

  // ── Reset mot de passe ─────────────────────────────────────────────────
  const handleResetPassword = async () => {
    if (resetPwd !== resetPwdConfirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (resetPwd.length < 6) { toast.error('Minimum 6 caractères'); return; }
    setSubmitting(true);
    try {
      const res = await apiService.resetEtablissementPassword(confirmReset.id, {
        password: resetPwd, password_confirmation: resetPwdConfirm,
      });
      if (res.success) {
        toast.success('Mot de passe réinitialisé');
        setConfirmReset(null);
        setResetPwd('');
        setResetPwdConfirm('');
        // ✅ Recharger la liste immédiatement sans actualiser la page
        await loadEtablissements();
      }
      else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur de réinitialisation'); }
    finally { setSubmitting(false); }
  };

  // ── Supprimer définitivement un établissement ───────────────────────────
  const openDeleteConfirm = (etablissement) => {
    setConfirmDelete(etablissement);
    setDeleteConfirmText('');
  };

  const closeDeleteConfirm = () => {
    if (deleting) return;
    setConfirmDelete(null);
    setDeleteConfirmText('');
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    if (deleteConfirmText.trim() !== confirmDelete.nom) return;

    setDeleting(true);
    try {
      const res = await apiService.deleteEtablissement(confirmDelete.id, true);
      if (res.success) {
        const s = res.supprime;
        toast.success(
          res.message || 'Établissement supprimé',
          s ? { description: `${s.personnel} personnel et ${s.patients} patient(s) concerné(s).` } : undefined
        );
        setConfirmDelete(null);
        setDeleteConfirmText('');
        await loadEtablissements();
        await loadStats();
      } else {
        toast.error(res.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Suppression établissement error:', err);
      toast.error(err?.response?.data?.message || 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  // ── Rendu ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

        {/* En-tête */}
        <div className="mb-2">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Hash className="h-4 w-4" /><span>Super Admin</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-500 mt-1">Gestion centralisée du système médical Salama</p>
        </div>

        {/* Statistiques globales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Établissements', value: stats?.etablissements, icon: Building2, color: 'teal' },
            { label: 'Établ. actifs', value: stats?.etablissements_actifs, icon: Activity, color: 'green' },
            { label: 'Personnel total', value: stats?.personnel, icon: Users, color: 'blue' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${color}-100`}>
                    <Icon className={`h-6 w-6 text-${color}-600`} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="text-3xl font-bold text-gray-900">{loadingStats ? '...' : (value ?? '—')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Gestion des établissements */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-100 rounded-lg"><Building2 className="h-5 w-5 text-teal-700" /></div>
                <div>
                  <CardTitle>Établissements</CardTitle>
                  <p className="text-sm text-gray-500 mt-0.5">{(pagination?.total ?? etablissements.length)} centre(s) enregistré(s)</p>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher un établissement..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button onClick={openCreate} className="bg-teal-600 hover:bg-teal-700 text-white whitespace-nowrap">
                  <Plus className="h-4 w-4 mr-2" /> Nouveau
                </Button>
              </div>
            </div>
          </CardHeader>
          {/* ── Onglets de filtrage rapide (Quick Tabs) ── */}
          <div className="px-6 pt-4 pb-0 border-b border-gray-100 bg-white">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'Tous', count: counts?.total ?? pagination?.total ?? etablissements.length },
                { id: 'actifs', label: 'Actifs', count: counts?.actifs },
                { id: 'inactifs', label: 'Inactifs', count: counts?.inactifs },
                { id: 'avec_abo', label: 'Avec abonnement', count: counts?.avec_abonnement },
                { id: 'sans_abo', label: 'Sans abonnement', count: counts?.sans_abonnement },
              ].map(tab => {
                const isActive = quickTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleQuickTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      isActive
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && tab.count !== null && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-teal-700 text-white' : 'bg-gray-200 text-gray-700'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Barre de filtres complète ── */}
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* Statut de l'établissement */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Statut établissement</label>
                <select
                  value={statusFilter}
                  onChange={e => { setStatusFilter(e.target.value); setQuickTab('custom'); }}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                >
                  <option value="">Tous les statuts</option>
                  <option value="1">Actif uniquement</option>
                  <option value="0">Inactif uniquement</option>
                </select>
              </div>

              {/* Ville */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Ville</label>
                <select
                  value={villeFilter}
                  onChange={e => setVilleFilter(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                >
                  <option value="">Toutes les villes</option>
                  {villes.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Type d'abonnement associé */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Plan d'abonnement</label>
                <select
                  value={planFilter}
                  onChange={e => setPlanFilter(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                >
                  <option value="">Tous les plans</option>
                  <option value="none">Sans plan (Aucun)</option>
                  {plans.map(plan => (
                    <option key={plan.id} value={plan.id}>{plan.display_name || plan.name}</option>
                  ))}
                </select>
              </div>

              {/* Statut de l'abonnement */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">État abonnement</label>
                <select
                  value={subStatusFilter}
                  onChange={e => { setSubStatusFilter(e.target.value); setQuickTab('custom'); }}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                >
                  <option value="">Tous les états</option>
                  <option value="active">Actif</option>
                  <option value="trial">Période d'essai</option>
                  <option value="none">Sans abonnement</option>
                  <option value="past_due">En retard</option>
                  <option value="expired">Expiré</option>
                  <option value="cancelled">Annulé</option>
                  <option value="on_hold">En pause</option>
                </select>
              </div>

              {/* Date d'inscription */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date d'inscription</label>
                <select
                  value={createdPeriod}
                  onChange={e => setCreatedPeriod(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                >
                  <option value="all">Toutes les dates</option>
                  <option value="today">Aujourd'hui</option>
                  <option value="week">Cette semaine</option>
                  <option value="month">Ce mois-ci</option>
                  <option value="custom">Période personnalisée</option>
                </select>
              </div>

              {/* Tri */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Trier par</label>
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={e => {
                    const [s, o] = e.target.value.split('-');
                    setSortBy(s);
                    setSortOrder(o);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                >
                  <option value="created_at-desc">Plus récents d'abord</option>
                  <option value="created_at-asc">Plus anciens d'abord</option>
                  <option value="nom-asc">Nom (A → Z)</option>
                  <option value="nom-desc">Nom (Z → A)</option>
                  <option value="ville-asc">Ville (A → Z)</option>
                </select>
              </div>
            </div>

            {/* Dates personnalisées d'inscription */}
            {createdPeriod === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-200">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Inscrit à partir du</label>
                  <input
                    type="date"
                    value={createdDebut}
                    onChange={e => setCreatedDebut(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Inscrit jusqu'au</label>
                  <input
                    type="date"
                    value={createdFin}
                    onChange={e => setCreatedFin(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-gray-300 bg-white text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 outline-none"
                  />
                </div>
              </div>
            )}

            {/* Filtres actifs + réinitialisation */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-200/60">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Filter className="w-3 h-3 text-teal-600" /> Filtres actifs :
                </span>
                {searchDebounce && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Recherche : {searchDebounce}
                    <button onClick={() => { setSearch(''); setSearchDebounce(''); }} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
                {statusFilter !== '' && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Statut : {statusFilter === '1' ? 'Actif' : 'Inactif'}
                    <button onClick={() => setStatusFilter('')} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
                {villeFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Ville : {villeFilter}
                    <button onClick={() => setVilleFilter('')} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
                {planFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Plan : {planFilter === 'none' ? 'Sans plan' : (plans.find(pl => String(pl.id) === String(planFilter))?.display_name || planFilter)}
                    <button onClick={() => setPlanFilter('')} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
                {subStatusFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Abonnement : {{ trial: 'Essai', active: 'Actif', none: 'Sans abonnement', past_due: 'En retard', expired: 'Expiré', cancelled: 'Annulé', on_hold: 'En pause' }[subStatusFilter] || subStatusFilter}
                    <button onClick={() => setSubStatusFilter('')} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
                {createdPeriod !== 'all' && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Inscription : {{ today: "Aujourd'hui", week: 'Cette semaine', month: 'Ce mois-ci', custom: `${createdDebut || '…'} → ${createdFin || '…'}` }[createdPeriod]}
                    <button onClick={() => { setCreatedPeriod('all'); setCreatedDebut(''); setCreatedFin(''); }} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
                {(sortBy !== 'created_at' || sortOrder !== 'desc') && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full border border-teal-200">
                    Tri : {sortBy} ({sortOrder})
                    <button onClick={() => { setSortBy('created_at'); setSortOrder('desc'); }} className="hover:text-teal-900 ml-0.5">×</button>
                  </span>
                )}
              </div>
            )}
          </div>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-xs">
                    <th className="text-left px-4 py-3 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('nom')}
                        className="inline-flex items-center gap-1 hover:text-teal-700 transition-colors"
                      >
                        <span>Nom</span>
                        {sortBy === 'nom' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-teal-600" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600">Email</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600">Téléphone</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('ville')}
                        className="inline-flex items-center gap-1 hover:text-teal-700 transition-colors"
                      >
                        <span>Ville</span>
                        {sortBy === 'ville' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-teal-600" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-600">Personnel</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('subscription_status')}
                        className="inline-flex items-center gap-1 hover:text-teal-700 transition-colors"
                      >
                        <span>Abonnement</span>
                        {sortBy === 'subscription_status' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-teal-600" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-600">
                      <button
                        onClick={() => handleSort('is_active')}
                        className="inline-flex items-center gap-1 hover:text-teal-700 transition-colors"
                      >
                        <span>Statut</span>
                        {sortBy === 'is_active' ? (
                          sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-teal-600" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingEtab ? (
                    <tr><td colSpan={8} className="text-center py-12">
                      <div className="flex items-center justify-center gap-2 text-gray-500">
                        <Spinner size={20} />
                        Chargement...
                      </div>
                    </td></tr>
                  ) : etablissements.length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-12 text-gray-500">
                      Aucun établissement trouvé
                      {hasActiveFilters ? (
                        <>
                          <p className="text-sm text-gray-400 mt-1">Aucun résultat ne correspond aux filtres sélectionnés.</p>
                        </>
                      ) : null}
                    </td></tr>
                  ) : etablissements.map(etab => (
                    <tr key={etab.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{etab.nom}</td>
                      <td className="px-4 py-3 text-gray-600">{etab.email || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{etab.telephone || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{etab.ville || '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded-full">
                          <Users className="h-3 w-3" />{etab.personnel_count ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex flex-col items-start gap-0.5">
                          <span className="text-xs font-medium text-gray-900">{etab.plan || 'Aucun'}</span>
                          {etab.subscription_status ? (
                            <span className={`inline-flex items-center text-[11px] px-2 py-0.5 rounded-full ${
                              etab.subscription_status === 'active' ? 'bg-emerald-50 text-emerald-700' :
                              etab.subscription_status === 'trial' ? 'bg-blue-50 text-blue-700' :
                              etab.subscription_status === 'expired' ? 'bg-red-50 text-red-700' :
                              etab.subscription_status === 'past_due' ? 'bg-amber-50 text-amber-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {{ trial: 'Essai', active: 'Actif', past_due: 'En retard', expired: 'Expiré', cancelled: 'Annulé', on_hold: 'En pause' }[etab.subscription_status] || etab.subscription_status}
                            </span>
                          ) : (
                            <span className="text-[11px] text-gray-400">Sans abonnement</span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={etab.is_active ? 'success' : 'destructive'}>
                          {etab.is_active ? 'Actif' : 'Inactif'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(etab)} className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 transition-colors" title="Modifier">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={async () => { await loadEtablissements(); setConfirmReset(etab); setResetPwd(''); setResetPwdConfirm(''); }} className="p-2 rounded-md text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-colors" title="Réinitialiser mot de passe">
                            <KeyRound className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleToggle(etab.id)} className="p-2 rounded-md text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors" title={etab.is_active ? 'Désactiver' : 'Activer'}>
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(etab)}
                            className="p-2 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Supprimer définitivement"
                            aria-label={`Supprimer ${etab.nom}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            
              <Pagination
                currentPage={page}
                totalPages={pagination?.last_page || 1}
                onPageChange={setPage}
                disabled={loadingEtab}
                totalItems={pagination?.total ?? etablissements.length}
                itemName="établissements"
              />
            </div>
          </CardContent>
        </Card>

        <div className="pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">Page Super Admin — Accessible via Ctrl+Tab puis A</p>
        </div>
      </div>

      {/* ── Modal Création ── */}
      <Modal isOpen={modalMode === 'create'} onClose={closeModal} title="Créer un établissement et son administrateur" size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="space-y-6">
              {/* Informations Établissement */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1.5 rounded-lg mb-3">
                  1. Informations de l'établissement
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Nom de l'établissement <span className="text-red-500">*</span></Label>
                    <Input value={etabForm.nom} onChange={e => handleFormChange('nom', e.target.value)} placeholder="Centre Médical Salama" className={etabErrors.nom ? 'border-red-500' : ''} />
                    {etabErrors.nom && <p className="text-red-500 text-sm mt-1">{etabErrors.nom}</p>}
                  </div>
                  <div>
                    <Label>Téléphone</Label>
                    <Input value={etabForm.telephone} onChange={e => handleFormChange('telephone', e.target.value)} placeholder="034 00 000 00" />
                  </div>
                  <div>
                    <Label>Ville</Label>
                    <Input value={etabForm.ville} onChange={e => handleFormChange('ville', e.target.value)} placeholder="Antananarivo" />
                  </div>
                  <div className="col-span-2">
                    <Label>Adresse</Label>
                    <Input value={etabForm.adresse} onChange={e => handleFormChange('adresse', e.target.value)} placeholder="Rue Exemple" />
                  </div>
                </div>
              </div>

              {/* Compte Administrateur */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1.5 rounded-lg mb-3">
                  2. Identifiants de l'administrateur
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nom de l'admin</Label>
                    <Input value={etabForm.admin_nom} onChange={e => handleFormChange('admin_nom', e.target.value)} placeholder="RAKOTO" />
                  </div>
                  <div>
                    <Label>Prénom de l'admin</Label>
                    <Input value={etabForm.admin_prenom} onChange={e => handleFormChange('admin_prenom', e.target.value)} placeholder="Jean" />
                  </div>
                  <div className="col-span-2">
                    <Label>Email de connexion (Identifiant) <span className="text-red-500">*</span></Label>
                    <Input type="email" value={etabForm.admin_email} onChange={e => handleFormChange('admin_email', e.target.value)} placeholder="admin@centre.mg" className={etabErrors.admin_email ? 'border-red-500' : ''} />
                    {etabErrors.admin_email && <p className="text-red-500 text-sm mt-1">{etabErrors.admin_email}</p>}
                  </div>
                  <div className="relative">
                    <Label>Mot de passe <span className="text-red-500">*</span></Label>
                    <div className="relative">
                      <Input type={showPwd ? 'text' : 'password'} value={etabForm.password} onChange={e => handleFormChange('password', e.target.value)} placeholder="Min. 6 caractères" className={etabErrors.password ? 'border-red-500' : ''} />
                      <button type="button" onClick={() => setShowPwd(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {etabErrors.password && <p className="text-red-500 text-sm mt-1">{etabErrors.password}</p>}
                  </div>
                  <div>
                    <Label>Confirmer le mot de passe <span className="text-red-500">*</span></Label>
                    <Input type="password" value={etabForm.password_confirmation} onChange={e => handleFormChange('password_confirmation', e.target.value)} placeholder="Répéter le mot de passe" className={etabErrors.password_confirmation ? 'border-red-500' : ''} />
                    {etabErrors.password_confirmation && <p className="text-red-500 text-sm mt-1">{etabErrors.password_confirmation}</p>}
                  </div>
                </div>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeModal}>Annuler</Button>
              <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">Créer l'établissement</Button>
            </div>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modal Édition ── */}
      <Modal isOpen={modalMode === 'edit'} onClose={closeModal} title={`Modifier — ${selectedEtab?.nom}`} size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nom de l'établissement <span className="text-red-500">*</span></Label>
                <Input value={etabForm.nom} onChange={e => handleFormChange('nom', e.target.value)} className={etabErrors.nom ? 'border-red-500' : ''} />
                {etabErrors.nom && <p className="text-red-500 text-sm mt-1">{etabErrors.nom}</p>}
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={etabForm.email} onChange={e => handleFormChange('email', e.target.value)} />
              </div>
              <div>
                <Label>Téléphone</Label>
                <Input value={etabForm.telephone} onChange={e => handleFormChange('telephone', e.target.value)} />
              </div>
              <div>
                <Label>Ville</Label>
                <Input value={etabForm.ville} onChange={e => handleFormChange('ville', e.target.value)} />
              </div>
              <div>
                <Label>Adresse</Label>
                <Input value={etabForm.adresse} onChange={e => handleFormChange('adresse', e.target.value)} />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeModal}>Annuler</Button>
              <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">Enregistrer</Button>
            </div>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Confirmation toggle ── */}
      <ConfirmModal
        isOpen={!!confirmToggle}
        onClose={() => setConfirmToggle(null)}
        onConfirm={() => handleToggle(confirmToggle.id)}
        title={confirmToggle?.is_active ? 'Désactiver l\'établissement' : 'Activer l\'établissement'}
        message={`Êtes-vous sûr de vouloir ${confirmToggle?.is_active ? 'désactiver' : 'activer'} "${confirmToggle?.nom}" ?`}
        confirmText={confirmToggle?.is_active ? 'Désactiver' : 'Activer'}
      />

      {/* ── Modal reset mot de passe ── */}
      <Modal isOpen={!!confirmReset} onClose={() => { setConfirmReset(null); setResetPwd(''); setResetPwdConfirm(''); setSearch(''); loadEtablissements(); }} title="Réinitialiser le mot de passe" size="sm">
        <ModalBody>
          <p className="text-sm text-gray-500 mb-4">
            Nouveau mot de passe pour l'établissement <strong>{confirmReset?.nom}</strong>
          </p>
          <div className="space-y-4">
            <div>
              <Label>Nouveau mot de passe <span className="text-red-500">*</span></Label>
              <div className="relative">
                <Input 
                  type={showResetPwd ? 'text' : 'password'} 
                  value={resetPwd} 
                  onChange={e => setResetPwd(e.target.value)} 
                  placeholder="Min. 6 caractères" 
                  minLength={6} 
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPwd(!showResetPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showResetPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <Label>Confirmer le mot de passe <span className="text-red-500">*</span></Label>
              <div className="relative">
                <Input 
                  type={showResetPwdConfirm ? 'text' : 'password'} 
                  value={resetPwdConfirm} 
                  onChange={e => setResetPwdConfirm(e.target.value)} 
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPwdConfirm(!showResetPwdConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showResetPwdConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => { setConfirmReset(null); setResetPwd(''); setResetPwdConfirm(''); }}>Annuler</Button>
            <Button onClick={handleResetPassword} loading={submitting} className="bg-amber-600 hover:bg-amber-700 text-white">Réinitialiser</Button>
          </div>
        </ModalFooter>
      </Modal>

      {/* ── Modal Login Super Admin ── */}
      <Modal isOpen={showLogin} onClose={() => setShowLogin(false)} title="Connexion Super Admin" size="sm">
        <form onSubmit={handleLogin}>
          <ModalBody>
            <div className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input type="email" value={loginForm.email} onChange={e => setLoginForm(prev => ({ ...prev, email: e.target.value }))} required placeholder="admin@salama.mg" />
              </div>
              <div>
                <Label>Mot de passe</Label>
                <Input type="password" value={loginForm.password} onChange={e => setLoginForm(prev => ({ ...prev, password: e.target.value }))} required placeholder="••••••••" />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowLogin(false)}>Annuler</Button>
              <Button type="submit" loading={loginLoading} className="bg-teal-600 hover:bg-teal-700 text-white">Se connecter</Button>
            </div>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modal Confirmation Action ── */}
      <ConfirmActionModal
        action={confirmAction}
        onConfirm={() => confirmAction?.callback?.()}
        onCancel={() => setConfirmAction(null)}
      />

      {/* ── Modal Suppression définitive (saisie du nom requise) ── */}
      <DeleteEtablissementModal
        etablissement={confirmDelete}
        confirmText={deleteConfirmText}
        setConfirmText={setDeleteConfirmText}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={closeDeleteConfirm}
      />
    </div>
  );
}
