import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import {
  Search, Plus, Pencil, Trash2, Power, KeyRound, ChevronLeft, ChevronRight,
  Users, Eye, EyeOff, Copy, Check, Laptop, Clock, ShieldCheck, RefreshCw, AlertCircle
} from 'lucide-react';

const POSTES = [
  { value: 'admin',        label: 'Administrateur' },
  { value: 'gerant',       label: 'Gérant' },
  { value: 'responsable',  label: 'Responsable' },
  { value: 'medecin',      label: 'Médecin' },
  { value: 'docteur',      label: 'Docteur' },
  { value: 'infirmiere',   label: 'Infirmier(e)' },
  { value: 'pharmacien',   label: 'Pharmacien' },
];

const POSTE_BADGE = {
  admin:       'primary',
  gerant:      'secondary',
  responsable: 'secondary',
  medecin:     'info',
  docteur:     'info',
  infirmiere:  'success',
  pharmacien:  'warning',
};

const initialForm = {
  nom: '',
  prenom: '',
  email: '',
  password: '',
  password_confirmation: '',
  poste: 'medecin',
  is_active: true,
};

const initialCodeForm = {
  label: '',
  duration_days: '7',
  max_usages: '1',
};

export default function UsersPage() {
  const [activeTab, setActiveTab]     = useState('users'); // 'users' | 'invitations'

  // ── Personnel ──
  const [personnels, setPersonnels]   = useState([]);
  const [pagination, setPagination]   = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [posteFilter, setPosteFilter] = useState('');
  const [page, setPage]               = useState(1);

  const [modalMode, setModalMode]       = useState(null); // 'create' | 'edit'
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [form, setForm]                 = useState(initialForm);
  const [formErrors, setFormErrors]     = useState({});
  const [submitting, setSubmitting]     = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null);
  const [confirmReset, setConfirmReset]   = useState(null);
  const [resetPwd, setResetPwd]           = useState('');
  const [resetPwdConfirm, setResetPwdConfirm] = useState('');
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [showResetPwdConfirm, setShowResetPwdConfirm] = useState(false);

  // ── Codes d'invitation ──
  const [invitationCodes, setInvitationCodes] = useState([]);
  const [loadingCodes, setLoadingCodes]       = useState(false);
  const [isCreateCodeOpen, setIsCreateCodeOpen] = useState(false);
  const [codeForm, setCodeForm]               = useState(initialCodeForm);
  const [submittingCode, setSubmittingCode]   = useState(false);
  const [newGeneratedCode, setNewGeneratedCode] = useState(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState(null);
  const [copiedCode, setCopiedCode]           = useState(null);

  // ── Chargement Personnel ─────────────────────────────────────────────────
  const fetchPersonnels = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (search)      params.search = search;
      if (posteFilter) params.poste  = posteFilter;

      const res = await apiService.getUtilisateurs(params);
      if (res.success) {
        setPersonnels(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } else {
        toast.error(res.message || 'Erreur de chargement');
      }
    } catch {
      toast.error('Erreur de chargement du personnel');
    } finally {
      setLoading(false);
    }
  }, [page, search, posteFilter]);

  // ── Chargement Codes d'invitation ───────────────────────────────────────
  const fetchInvitationCodes = useCallback(async () => {
    setLoadingCodes(true);
    try {
      const res = await apiService.getInvitationCodes();
      if (res.success) {
        setInvitationCodes(res.data || []);
      } else {
        toast.error(res.message || 'Erreur de chargement des codes');
      }
    } catch {
      toast.error('Erreur de chargement des codes d\'invitation');
    } finally {
      setLoadingCodes(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchPersonnels();
    } else if (activeTab === 'invitations') {
      fetchInvitationCodes();
    }
  }, [activeTab, fetchPersonnels, fetchInvitationCodes]);

  useEffect(() => { setPage(1); }, [search, posteFilter]);

  // ── Modals Personnel ───────────────────────────────────────────────────
  const openCreate = () => {
    setSelectedUser(null);
    setForm(initialForm);
    setFormErrors({});
    setModalMode('create');
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setFormErrors({});
    setForm({
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || '',
      poste: user.poste || 'medecin',
      is_active: user.is_active ?? user.actif ?? true,
      password: '',
      password_confirmation: '',
    });
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedUser(null);
    setForm(initialForm);
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: undefined }));
  };

  // ── Création / Édition Personnel ───────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.nom?.trim()) newErrors.nom = 'Le nom est obligatoire';
    if (!form.prenom?.trim()) newErrors.prenom = 'Le prénom est obligatoire';
    if (modalMode === 'create') {
      if (!form.password) newErrors.password = 'Le mot de passe est obligatoire';
      else if (form.password.length < 6) newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      if (!form.password_confirmation) newErrors.password_confirmation = 'La confirmation du mot de passe est obligatoire';
      if (form.password !== form.password_confirmation) newErrors.password_confirmation = 'Les mots de passe ne correspondent pas';
      if (!form.poste) newErrors.poste = 'Le poste est obligatoire';
    }
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        const payload = {
          nom: form.nom.trim(),
          prenom: form.prenom.trim(),
          email: form.email?.trim() || null,
          password: form.password,
          password_confirmation: form.password_confirmation,
          poste: form.poste,
        };
        const res = await apiService.createUtilisateur(payload);
        if (res.success) {
          toast.success('Membre ajouté avec succès');
          closeModal();
          fetchPersonnels();
        } else {
          toast.error(res.message || 'Erreur lors de la création');
        }
      } else {
        const payload = {
          nom: form.nom.trim(),
          prenom: form.prenom.trim(),
          email: form.email?.trim() || null,
          poste: form.poste,
          is_active: form.is_active,
        };
        if (form.password) {
          payload.password = form.password;
          payload.password_confirmation = form.password_confirmation;
        }
        const res = await apiService.updateUtilisateur(selectedUser.id, payload);
        if (res.success) {
          toast.success('Modifications enregistrées');
          closeModal();
          fetchPersonnels();
        } else {
          toast.error(res.message || 'Erreur lors de la mise à jour');
        }
      }
    } catch {
      toast.error('Une erreur est survenue');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async () => {
    if (!confirmToggle) return;
    setSubmitting(true);
    try {
      const res = await apiService.toggleUtilisateurActif(confirmToggle.id);
      if (res.success) {
        toast.success(res.message || 'Statut mis à jour');
        setConfirmToggle(null);
        fetchPersonnels();
      } else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur lors du changement de statut'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSubmitting(true);
    try {
      const res = await apiService.deleteUtilisateur(confirmDelete.id);
      if (res.success) {
        toast.success('Membre supprimé');
        setConfirmDelete(null);
        fetchPersonnels();
      } else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur lors de la suppression'); }
    finally { setSubmitting(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetPwd) { toast.error('Mot de passe obligatoire'); return; }
    if (resetPwd.length < 6) { toast.error('Au moins 6 caractères'); return; }
    if (resetPwd !== resetPwdConfirm) { toast.error('Les mots de passe ne correspondent pas'); return; }

    setSubmitting(true);
    try {
      const res = await apiService.resetUtilisateurPassword(confirmReset.id, {
        mot_de_passe: resetPwd,
        mot_de_passe_confirmation: resetPwdConfirm,
      });
      if (res.success) {
        toast.success('Mot de passe réinitialisé');
        setConfirmReset(null); setResetPwd(''); setResetPwdConfirm('');
      } else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur de réinitialisation'); }
    finally { setSubmitting(false); }
  };

  // ── Actions Codes d'invitation ─────────────────────────────────────────
  const handleCreateInvitationCode = async (e) => {
    e.preventDefault();
    setSubmittingCode(true);
    try {
      const payload = {
        label: codeForm.label.trim() || null,
        duration_days: codeForm.duration_days === 'permanent' ? null : parseInt(codeForm.duration_days, 10),
        max_usages: codeForm.max_usages === 'unlimited' ? null : parseInt(codeForm.max_usages, 10),
      };

      const res = await apiService.createInvitationCode(payload);
      if (res.success && res.data) {
        toast.success("Code d'invitation généré avec succès !");
        setIsCreateCodeOpen(false);
        setCodeForm(initialCodeForm);
        setNewGeneratedCode(res.data);
        fetchInvitationCodes();
      } else {
        toast.error(res.message || 'Erreur lors de la création du code');
      }
    } catch {
      toast.error('Une erreur est survenue');
    } finally {
      setSubmittingCode(false);
    }
  };

  const handleToggleCode = async (codeItem) => {
    try {
      const res = await apiService.toggleInvitationCode(codeItem.id);
      if (res.success) {
        toast.success(res.message);
        fetchInvitationCodes();
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch {
      toast.error('Erreur lors du changement de statut du code');
    }
  };

  const handleDeleteCode = async () => {
    if (!confirmDeleteCode) return;
    try {
      const res = await apiService.deleteInvitationCode(confirmDeleteCode.id);
      if (res.success) {
        toast.success('Code supprimé avec succès');
        setConfirmDeleteCode(null);
        fetchInvitationCodes();
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    toast.success('Code copié dans le presse-papier !');
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const isActive = (u) => u.is_active ?? u.actif ?? true;

  // ── Rendu ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      
      {/* En-tête principal avec Sélecteur d'Onglets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-100 rounded-xl text-teal-700 shadow-sm">
            {activeTab === 'users' ? <Users className="h-6 w-6" /> : <Laptop className="h-6 w-6" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Personnel & Accès</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Gestion des membres de l'équipe et des connexions de nouveaux PC
            </p>
          </div>
        </div>

        {/* Boutons d'actions rapides du header */}
        <div className="flex items-center gap-2">
          {activeTab === 'users' ? (
            <Button onClick={openCreate} className="bg-teal-600 hover:bg-teal-700 text-white">
              <Plus className="h-4 w-4 mr-2" /> Ajouter un membre
            </Button>
          ) : (
            <Button onClick={() => setIsCreateCodeOpen(true)} className="bg-teal-600 hover:bg-teal-700 text-white">
              <KeyRound className="h-4 w-4 mr-2" /> Générer un code PC
            </Button>
          )}
        </div>
      </div>

      {/* Barre d'onglets */}
      <div className="flex border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'users'
              ? 'border-teal-600 text-teal-700 bg-teal-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Users className="h-4 w-4" />
          Membres du personnel
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            {pagination.total || personnels.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('invitations')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'invitations'
              ? 'border-teal-600 text-teal-700 bg-teal-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Codes d'invitation (Nouveaux PC)
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
            {invitationCodes.filter(c => c.is_valid).length} actif(s)
          </span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* ONGLET 1 : MEMBRES DU PERSONNEL                                      */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'users' && (
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-gray-900">Liste des utilisateurs</h2>
              <Button onClick={openCreate} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="h-4 w-4" />
                Ajouter un membre
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom/prénom/email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <select
                value={posteFilter}
                onChange={(e) => setPosteFilter(e.target.value)}
                className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Tous les postes</option>
                {POSTES.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nom & Prénom</th>
                    <th className="px-4 py-3 font-semibold">Poste</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="h-4 w-4 animate-spin text-teal-600" />
                          <span>Chargement du personnel...</span>
                        </div>
                      </td>
                    </tr>
                  ) : personnels.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-gray-400">
                        Aucun membre trouvé
                      </td>
                    </tr>
                  ) : (
                    personnels.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                          {u.nom_complet || `${u.prenom || ''} ${u.nom || ''}`.trim()}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge variant={POSTE_BADGE[u.poste] || 'secondary'}>
                            {POSTES.find(p => p.value === u.poste)?.label || u.poste}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                          {u.email || '-'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge variant={isActive(u) ? 'success' : 'destructive'}>
                            {isActive(u) ? 'Actif' : 'Inactif'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { setConfirmReset(u); setResetPwd(''); setResetPwdConfirm(''); }}
                              title="Réinitialiser le mot de passe"
                              className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                            >
                              <KeyRound className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(u)}
                              title="Modifier"
                              className="text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmToggle(u)}
                              title={isActive(u) ? 'Désactiver' : 'Activer'}
                              className={isActive(u) ? 'text-gray-400 hover:text-red-600 hover:bg-red-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}
                            >
                              <Power className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmDelete(u)}
                              title="Supprimer"
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>

          {pagination.last_page > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-3 sm:px-4 py-3 border-t border-gray-200 gap-2">
              <span className="text-sm text-gray-500 text-center sm:text-left">
                Page {pagination.current_page} sur {pagination.last_page}
              </span>
              <div className="flex gap-2 justify-center sm:justify-end">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))}
                  disabled={page >= pagination.last_page}
                  className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* ONGLET 2 : CODES D'INVITATION ÉTABLISSEMENT                           */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'invitations' && (
        <div className="space-y-6">
          {/* Bannière explicative */}
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-teal-600 text-white rounded-lg mt-0.5 flex-shrink-0">
                <Laptop className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-teal-900">Comment connecter un nouvel ordinateur ?</h3>
                <p className="text-sm text-teal-700 mt-0.5">
                  Générez un code d'invitation ci-dessous et donnez-le à votre collaborateur. Sur son nouveau PC, il n'aura qu'à ouvrir la page de connexion établissement et saisir ce code pour lier directement le poste.
                </p>
              </div>
            </div>
            <Button
              onClick={() => setIsCreateCodeOpen(true)}
              className="bg-teal-600 hover:bg-teal-700 text-white flex-shrink-0 whitespace-nowrap shadow-sm"
            >
              <KeyRound className="h-4 w-4 mr-2" />
              Nouveau Code d'accès
            </Button>
          </div>

          {/* Tableau des codes */}
          <Card>
            <CardHeader className="p-4 sm:p-6 flex flex-row items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Codes d'invitation actifs et historiques</h2>
                <p className="text-xs text-gray-500 mt-0.5">Ces codes permettent de configurer l'accès établissement sur de nouveaux appareils</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchInvitationCodes}
                disabled={loadingCodes}
                className="gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingCodes ? 'animate-spin' : ''}`} />
                Actualiser
              </Button>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Code d'invitation</th>
                      <th className="px-4 py-3 font-semibold">Emplacement / Libellé</th>
                      <th className="px-4 py-3 font-semibold">Utilisations</th>
                      <th className="px-4 py-3 font-semibold">Validité</th>
                      <th className="px-4 py-3 font-semibold">Statut</th>
                      <th className="px-4 py-3 font-semibold">Créé par</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loadingCodes ? (
                      <tr>
                        <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="h-4 w-4 animate-spin text-teal-600" />
                            <span>Chargement des codes...</span>
                          </div>
                        </td>
                      </tr>
                    ) : invitationCodes.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-4 py-12 text-center text-gray-400">
                          <KeyRound className="h-8 w-8 mx-auto mb-2 opacity-40 text-teal-600" />
                          <p className="font-medium text-gray-600">Aucun code d'invitation créé</p>
                          <p className="text-xs text-gray-400 mt-1">Cliquez sur "Générer un code PC" pour autoriser un nouvel ordinateur.</p>
                        </td>
                      </tr>
                    ) : (
                      invitationCodes.map(codeItem => (
                        <tr key={codeItem.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-4 py-3 font-mono font-bold text-teal-700 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="bg-teal-50 border border-teal-200 px-2.5 py-1 rounded text-sm tracking-wider">
                                {codeItem.code}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(codeItem.code)}
                                title="Copier le code"
                                className="p-1 rounded text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                              >
                                {copiedCode === codeItem.code ? (
                                  <Check className="h-4 w-4 text-green-600" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-900 font-medium whitespace-nowrap">
                            {codeItem.label || <span className="text-gray-400 font-normal italic">Sans libellé</span>}
                          </td>
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                            <span className="font-semibold text-gray-900">{codeItem.usages_count}</span>
                            <span className="text-gray-400"> / {codeItem.max_usages ? codeItem.max_usages : 'Illimité'}</span>
                          </td>
                          <td className="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">
                            {codeItem.expires_at ? (
                              <div>
                                <span>Expire le {new Date(codeItem.expires_at).toLocaleDateString('fr-FR')}</span>
                                <div className="text-gray-400">{new Date(codeItem.expires_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                              </div>
                            ) : (
                              <span className="text-teal-700 font-medium bg-teal-50 px-2 py-0.5 rounded-full">Permanent</span>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {codeItem.status === 'actif' && (
                              <Badge variant="success">Actif</Badge>
                            )}
                            {codeItem.status === 'inactif' && (
                              <Badge variant="destructive">Désactivé</Badge>
                            )}
                            {codeItem.status === 'expire' && (
                              <Badge variant="warning">Expiré</Badge>
                            )}
                            {codeItem.status === 'epuise' && (
                              <Badge variant="secondary">Épuisé</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                            {codeItem.created_by?.nom_complet || '-'}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleCode(codeItem)}
                                title={codeItem.is_active ? 'Désactiver le code' : 'Activer le code'}
                                className={codeItem.is_active ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}
                              >
                                <Power className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmDeleteCode(codeItem)}
                                title="Supprimer"
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Modal Création Membre du Personnel ── */}
      <Modal isOpen={modalMode === 'create'} onClose={closeModal} title="Ajouter un membre du personnel" size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nom <span className="text-red-500">*</span></Label>
                <Input value={form.nom} onChange={e => handleChange('nom', e.target.value)} placeholder="Ex: RAKOTO" className={formErrors.nom ? 'border-red-500' : ''} />
                {formErrors.nom && <p className="text-red-500 text-sm mt-1">{formErrors.nom}</p>}
              </div>
              <div>
                <Label>Prénom <span className="text-red-500">*</span></Label>
                <Input value={form.prenom} onChange={e => handleChange('prenom', e.target.value)} placeholder="Ex: Jean" className={formErrors.prenom ? 'border-red-500' : ''} />
                {formErrors.prenom && <p className="text-red-500 text-sm mt-1">{formErrors.prenom}</p>}
              </div>
              <div className="col-span-2">
                <Label>Email <span className="text-gray-400 text-xs">(optionnel)</span></Label>
                <Input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} placeholder="exemple@email.com" />
              </div>
              <div>
                <Label>Mot de passe <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Input 
                    type={showPassword ? 'text' : 'password'} 
                    value={form.password} 
                    onChange={e => handleChange('password', e.target.value)} 
                    placeholder="Min. 6 caractères" 
                    className={formErrors.password ? 'border-red-500 pr-10' : 'pr-10'} 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {formErrors.password && <p className="text-red-500 text-sm mt-1">{formErrors.password}</p>}
              </div>
              <div>
                <Label>Confirmer le mot de passe <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Input 
                    type={showPasswordConfirm ? 'text' : 'password'} 
                    value={form.password_confirmation} 
                    onChange={e => handleChange('password_confirmation', e.target.value)} 
                    placeholder="Répéter le mot de passe" 
                    className={formErrors.password_confirmation ? 'border-red-500 pr-10' : 'pr-10'} 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {formErrors.password_confirmation && <p className="text-red-500 text-sm mt-1">{formErrors.password_confirmation}</p>}
              </div>
              <div className="col-span-2">
                <Label>Poste <span className="text-red-500">*</span></Label>
                <select
                  value={form.poste}
                  onChange={e => handleChange('poste', e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {POSTES.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={closeModal} disabled={submitting}>
              Annuler
            </Button>
            <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">
              Créer le compte
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modal Édition Membre ── */}
      <Modal isOpen={modalMode === 'edit'} onClose={closeModal} title="Modifier le membre du personnel" size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nom <span className="text-red-500">*</span></Label>
                <Input value={form.nom} onChange={e => handleChange('nom', e.target.value)} />
              </div>
              <div>
                <Label>Prénom <span className="text-red-500">*</span></Label>
                <Input value={form.prenom} onChange={e => handleChange('prenom', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label>Poste <span className="text-red-500">*</span></Label>
                <select
                  value={form.poste}
                  onChange={e => handleChange('poste', e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {POSTES.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  checked={form.is_active}
                  onChange={e => handleChange('is_active', e.target.checked)}
                  className="rounded border-gray-300 text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                <label htmlFor="edit_is_active" className="text-sm font-medium text-gray-700">Compte actif</label>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={closeModal} disabled={submitting}>
              Annuler
            </Button>
            <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">
              Enregistrer
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modal Génération Code d'Invitation ── */}
      <Modal isOpen={isCreateCodeOpen} onClose={() => setIsCreateCodeOpen(false)} title="Générer un code d'invitation (Connexion nouveau PC)">
        <form onSubmit={handleCreateInvitationCode}>
          <ModalBody>
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                <span>Ce code permettra de lier un ordinateur à votre établissement sans partager le mot de passe principal.</span>
              </div>

              <div>
                <Label htmlFor="codeLabel">Emplacement ou Description <span className="text-gray-400 text-xs">(optionnel)</span></Label>
                <Input
                  id="codeLabel"
                  value={codeForm.label}
                  onChange={e => setCodeForm(prev => ({ ...prev, label: e.target.value }))}
                  placeholder="ex: PC Accueil, Ordinateur Salle 3, Portable Dr..."
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="codeDuration">Durée de validité</Label>
                  <select
                    id="codeDuration"
                    value={codeForm.duration_days}
                    onChange={e => setCodeForm(prev => ({ ...prev, duration_days: e.target.value }))}
                    className="w-full h-10 mt-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="1">24 heures (1 jour)</option>
                    <option value="7">7 jours (1 semaine)</option>
                    <option value="30">30 jours (1 mois)</option>
                    <option value="90">90 jours (3 mois)</option>
                    <option value="permanent">Permanent (Sans expiration)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="codeMaxUsages">Nombre d'utilisations</Label>
                  <select
                    id="codeMaxUsages"
                    value={codeForm.max_usages}
                    onChange={e => setCodeForm(prev => ({ ...prev, max_usages: e.target.value }))}
                    className="w-full h-10 mt-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="1">1 utilisation (Usage unique)</option>
                    <option value="3">3 utilisations</option>
                    <option value="5">5 utilisations</option>
                    <option value="10">10 utilisations</option>
                    <option value="unlimited">Illimité</option>
                  </select>
                </div>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => setIsCreateCodeOpen(false)} disabled={submittingCode}>
              Annuler
            </Button>
            <Button type="submit" loading={submittingCode} className="bg-teal-600 hover:bg-teal-700 text-white">
              Générer le code
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modal Succès Code Généré ── */}
      <Modal isOpen={!!newGeneratedCode} onClose={() => setNewGeneratedCode(null)} title="Code d'invitation généré">
        <ModalBody>
          <div className="text-center py-3 space-y-4">
            <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
              <Check className="h-6 w-6" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Transmettez ce code pour connecter le nouveau poste :</p>
              <div className="mt-3 p-4 bg-teal-50 border-2 border-dashed border-teal-300 rounded-xl flex items-center justify-center gap-3">
                <span className="font-mono text-2xl font-bold tracking-widest text-teal-800">
                  {newGeneratedCode?.code}
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(newGeneratedCode?.code)}
                  className="p-2 rounded-lg bg-white border border-teal-200 text-teal-700 hover:bg-teal-100 transition-colors shadow-sm"
                  title="Copier le code"
                >
                  <Copy className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 text-left space-y-1">
              <p className="font-semibold text-slate-800">Instructions pour le personnel :</p>
              <ol className="list-decimal list-inside space-y-0.5">
                <li>Ouvrir l'application sur le nouveau PC.</li>
                <li>Sur la page de connexion, choisir l'onglet <strong>Code d'invitation</strong>.</li>
                <li>Saisir <span className="font-mono font-bold text-teal-700">{newGeneratedCode?.code}</span> pour activer le poste.</li>
              </ol>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button onClick={() => setNewGeneratedCode(null)} className="w-full bg-teal-600 hover:bg-teal-700 text-white">
            Terminé
          </Button>
        </ModalFooter>
      </Modal>

      {/* ── Modal Réinitialisation Mot de passe Personnel ── */}
      <Modal isOpen={!!confirmReset} onClose={() => setConfirmReset(null)} title="Réinitialiser le mot de passe">
        <form onSubmit={handleResetPassword}>
          <ModalBody>
            <p className="text-sm text-gray-600 mb-4">
              Nouveau mot de passe pour <strong>{confirmReset?.nom_complet || `${confirmReset?.prenom} ${confirmReset?.nom}`}</strong> :
            </p>
            <div className="space-y-4">
              <div>
                <Label>Nouveau mot de passe</Label>
                <div className="relative">
                  <Input 
                    type={showResetPwd ? 'text' : 'password'} 
                    value={resetPwd} 
                    onChange={e => setResetPwd(e.target.value)} 
                    placeholder="Min. 6 caractères" 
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
                <Label>Confirmer le mot de passe</Label>
                <div className="relative">
                  <Input 
                    type={showResetPwdConfirm ? 'text' : 'password'} 
                    value={resetPwdConfirm} 
                    onChange={e => setResetPwdConfirm(e.target.value)} 
                    placeholder="Répéter le mot de passe" 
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
            <Button type="button" variant="outline" onClick={() => setConfirmReset(null)} disabled={submitting}>
              Annuler
            </Button>
            <Button type="submit" loading={submitting} className="bg-amber-600 hover:bg-amber-700 text-white">
              Réinitialiser
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modals de confirmation Personnel ── */}
      <ConfirmModal
        isOpen={!!confirmToggle}
        onClose={() => setConfirmToggle(null)}
        onConfirm={handleToggle}
        title={isActive(confirmToggle || {}) ? 'Désactiver le compte' : 'Activer le compte'}
        message={`Êtes-vous sûr de vouloir ${isActive(confirmToggle || {}) ? 'désactiver' : 'activer'} le compte de ${confirmToggle?.nom_complet || confirmToggle?.nom} ?`}
        confirmLabel={isActive(confirmToggle || {}) ? 'Désactiver' : 'Activer'}
        confirmVariant={isActive(confirmToggle || {}) ? 'danger' : 'primary'}
      />

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Supprimer le membre"
        message={`Êtes-vous sûr de vouloir supprimer définitivement ${confirmDelete?.nom_complet || confirmDelete?.nom} ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        confirmVariant="danger"
      />

      {/* ── Modal de confirmation Code ── */}
      <ConfirmModal
        isOpen={!!confirmDeleteCode}
        onClose={() => setConfirmDeleteCode(null)}
        onConfirm={handleDeleteCode}
        title="Supprimer le code d'invitation"
        message={`Êtes-vous sûr de vouloir supprimer le code ${confirmDeleteCode?.code} ? Les ordinateurs tentant d'utiliser ce code ne pourront plus se connecter.`}
        confirmLabel="Supprimer le code"
        confirmVariant="danger"
      />

    </div>
  );
}
