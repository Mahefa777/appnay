import { useState, useEffect, useCallback } from 'react';
import Pagination from '../components/ui/Pagination.jsx';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import { useSubscriptionGuard } from '../hooks/useSubscriptionGuard.js';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import {
  Search, Plus, Pencil, Trash2, Power, KeyRound, ChevronLeft, ChevronRight,
  Users, Eye, EyeOff, Clock, ShieldCheck, AlertCircle, RefreshCw
} from 'lucide-react';

import { ROLES, ROLES_BADGE, normalizeRole, roleLabel } from '../constants/roles.js';
import { formatPersonName } from '../lib/utils.js';

const initialForm = {
  nom: '',
  prenom: '',
  email: '',
  password: '',
  password_confirmation: '',
  poste: 'medecin',
  is_active: true,
};


export default function UsersPage() {
  const { canWrite } = useSubscriptionGuard();
  const { forceStrongPasswords, validatePassword } = usePlatform();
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

  useEffect(() => {
    fetchPersonnels();
  }, [fetchPersonnels]);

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

  const isActive = (u) => u.is_active ?? u.actif ?? true;

  // ── Rendu ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      
      {/* En-tête principal avec Sélecteur d'Onglets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-100 rounded-xl text-teal-700 shadow-sm">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Personnel & Accès</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Gestion des membres de l'équipe et des connexions de nouveaux PC
            </p>
          </div>
        </div>

        {/* Boutons d'actions rapides du header */}
      </div>

      {/* Barre d'onglets */}
      <div className="flex border-b border-gray-200">
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 border-teal-600 text-teal-700 bg-teal-50/50 rounded-t-lg"
        >
          <Users className="h-4 w-4" />
          Membres du personnel
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            {pagination.total || personnels.length}
          </span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* MEMBRES DU PERSONNEL                                                 */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-gray-900">Liste des utilisateurs</h2>
              <Button onClick={openCreate} disabled={!canWrite} title={!canWrite ? "Actions d'écriture restreintes (abonnement expiré)" : ""} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-50 disabled:cursor-not-allowed">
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
                  className="w-full h-10 pl-10 pr-4 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                />
              </div>
              <select
                value={posteFilter}
                onChange={(e) => setPosteFilter(e.target.value)}
                className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              >
                <option value="">Tous les postes</option>
                {ROLES.map(p => (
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
                          {formatPersonName(u)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge variant={ROLES_BADGE[normalizeRole(u.poste)] || 'secondary'}>
                            {roleLabel(u.poste)}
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

          <Pagination
            currentPage={page}
            totalPages={pagination.last_page}
            onPageChange={setPage}
            totalItems={pagination.total}
            itemName="membres"
          />
        </Card>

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
                  className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                >
                  {ROLES.map(p => (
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
                  className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                >
                  {ROLES.map(p => (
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
                  className="rounded border-gray-300 text-slate-700 focus:ring-slate-400 h-4 w-4"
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



    </div>
  );
}
