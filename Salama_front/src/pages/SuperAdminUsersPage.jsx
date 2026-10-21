import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import { Search, Plus, Pencil, Trash2, Power, KeyRound, ChevronLeft, ChevronRight, ArrowLeft, UserCog, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { Spinner } from '../components/ui/Spinner.jsx';

import { ROLES, ROLES_BADGE, normalizeRole, roleLabel } from '../constants/roles.js';

const initialFormState = {
  nom: '',
  prenom: '',
  email: '',
  mot_de_passe: '',
  mot_de_passe_confirmation: '',
  role: 'infirmier',
  actif: true,
};

export default function SuperAdminUsersPage() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [actifFilter, setActifFilter] = useState(''); // '' | '1' | '0'
  const [searchDebounce, setSearchDebounce] = useState('');
  const [page, setPage] = useState(1);

  const [modalMode, setModalMode] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null);
  const [confirmReset, setConfirmReset] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetPasswordConfirm, setShowResetPasswordConfirm] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (searchDebounce) params.search = searchDebounce;
      if (roleFilter) params.role = roleFilter;
      if (actifFilter !== '') params.actif = actifFilter;
      const res = await apiService.getUtilisateurs(params);
      if (res.success) {
        setUtilisateurs(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } else {
        toast.error(res.message || 'Erreur de chargement');
      }
    } catch {
      toast.error('Erreur de chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  }, [page, searchDebounce, roleFilter, actifFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { setPage(1); }, [searchDebounce, roleFilter, actifFilter]);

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

  // ── Filtres : état actif + réinitialisation ──
  const hasActiveFilters = !!(searchDebounce || roleFilter || actifFilter !== '');
  const resetFilters = () => {
    setSearch('');
    setSearchDebounce('');
    setRoleFilter('');
    setActifFilter('');
    setPage(1);
  };

  const openCreate = () => {
    setSelectedUser(null);
    setForm(initialFormState);
    setFormErrors({});
    setModalMode('create');
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setFormErrors({});
    setForm({ nom: user.nom, prenom: user.prenom, email: user.email, role: user.role, actif: user.actif, mot_de_passe: '', mot_de_passe_confirmation: '' });
    setModalMode('edit');
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.nom?.trim()) newErrors.nom = 'Le nom est obligatoire';
    if (!form.prenom?.trim()) newErrors.prenom = 'Le prénom est obligatoire';
    if (!form.email?.trim()) newErrors.email = "L'email est obligatoire";
    if (modalMode === 'create') {
      if (!form.mot_de_passe) newErrors.mot_de_passe = 'Le mot de passe est obligatoire';
      else if (form.mot_de_passe.length < 8) newErrors.mot_de_passe = 'Le mot de passe doit contenir au moins 8 caractères';
      if (!form.mot_de_passe_confirmation) newErrors.mot_de_passe_confirmation = 'La confirmation du mot de passe est obligatoire';
      if (form.mot_de_passe !== form.mot_de_passe_confirmation) newErrors.mot_de_passe_confirmation = 'Les mots de passe ne correspondent pas';
      if (!form.role) newErrors.role = 'Le rôle est obligatoire';
    }
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    setFormErrors({});
    setSubmitting(true);
    try {
      let res;
      if (modalMode === 'create') {
        res = await apiService.createUtilisateur(form);
        if (res.success) {
          toast.success('Utilisateur créé avec succès');
          closeModal();
          fetchUsers();
        } else {
          toast.error(res.message || 'Erreur de création');
        }
      } else if (modalMode === 'edit') {
        const data = { nom: form.nom, prenom: form.prenom, email: form.email, role: form.role, actif: form.actif };
        res = await apiService.updateUtilisateur(selectedUser.id, data);
        if (res.success) {
          toast.success('Utilisateur mis à jour');
          closeModal();
          fetchUsers();
        } else {
          toast.error(res.message || 'Erreur de mise à jour');
        }
      }
    } catch {
      toast.error('Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await apiService.deleteUtilisateur(id);
      if (res.success) {
        toast.success('Utilisateur supprimé');
        setConfirmDelete(null);
        fetchUsers();
      } else {
        toast.error(res.message || 'Erreur de suppression');
      }
    } catch {
      toast.error('Erreur de suppression');
    }
  };

  const handleToggleActif = async (id) => {
    try {
      const res = await apiService.toggleUtilisateurActif(id);
      if (res.success) {
        toast.success(res.message);
        setConfirmToggle(null);
        fetchUsers();
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch {
      toast.error('Erreur');
    }
  };

  const handleResetPassword = async () => {
    if (resetPassword !== resetPasswordConfirm) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    if (resetPassword.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiService.resetUtilisateurPassword(confirmReset.id, {
        mot_de_passe: resetPassword,
        mot_de_passe_confirmation: resetPasswordConfirm,
      });
      if (res.success) {
        toast.success('Mot de passe réinitialisé');
        setConfirmReset(null);
        setResetPassword('');
        setResetPasswordConfirm('');
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch {
      toast.error('Erreur de réinitialisation');
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedUser(null);
    setForm(initialFormState);
    setFormErrors({});
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <UserCog className="h-4 w-4" />
              <span>Super Admin</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des utilisateurs</h1>
            <p className="text-gray-500 mt-1">{pagination.total} utilisateur(s)</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/tritor52"
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Link>
            <Button onClick={openCreate} className="bg-teal-600 hover:bg-teal-700 text-white">
              <Plus className="h-4 w-4 mr-2" /> Nouvel utilisateur
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, prénom ou email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Tous les rôles</option>
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              <select
                value={actifFilter}
                onChange={(e) => setActifFilter(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Tous les statuts</option>
                <option value="1">Actif</option>
                <option value="0">Inactif</option>
              </select>
              {hasActiveFilters && (
                <Button onClick={resetFilters} variant="outline" className="h-10 text-red-600 border-red-200 hover:bg-red-50">
                  <RotateCcw className="w-4 h-4 mr-2" /> Réinitialiser les filtres
                </Button>
              )}
            </div>
            {/* Filtres actifs */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 pt-3">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Filtres actifs :</span>
                {searchDebounce && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full">
                    Recherche : {searchDebounce}
                    <button onClick={() => { setSearch(''); setSearchDebounce(''); }} className="hover:text-teal-900" aria-label="Retirer la recherche">×</button>
                  </span>
                )}
                {roleFilter && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full">
                    Rôle : {ROLES.find(r => r.value === roleFilter)?.label || roleFilter}
                    <button onClick={() => setRoleFilter('')} className="hover:text-teal-900" aria-label="Retirer le filtre rôle">×</button>
                  </span>
                )}
                {actifFilter !== '' && (
                  <span className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full">
                    Statut : {actifFilter === '1' ? 'Actif' : 'Inactif'}
                    <button onClick={() => setActifFilter('')} className="hover:text-teal-900" aria-label="Retirer le filtre statut">×</button>
                  </span>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Nom</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Prénom</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Rôle</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Statut</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-500">
                        <div className="flex items-center justify-center gap-2">
                          <Spinner size={20} />
                          Chargement...
                        </div>
                      </td>
                    </tr>
                  ) : utilisateurs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-500">
                        Aucun utilisateur trouvé
                        {hasActiveFilters ? (
                          <>
                            <p className="text-sm text-gray-400 mt-1">Aucun résultat ne correspond aux filtres sélectionnés.</p>
                            <Button onClick={resetFilters} variant="outline" size="sm" className="mt-3 text-red-600 border-red-200 hover:bg-red-50">
                              <RotateCcw className="w-4 h-4 mr-2" /> Réinitialiser les filtres
                            </Button>
                          </>
                        ) : null}
                      </td>
                    </tr>
                  ) : (
                    utilisateurs.map((user) => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900">{user.nom}</td>
                        <td className="px-4 py-3 text-gray-700">{user.prenom}</td>
                        <td className="px-4 py-3 text-gray-700">{user.email}</td>
                        <td className="px-4 py-3">
                          <Badge variant={ROLES_BADGE[normalizeRole(user.role)] || 'secondary'}>
                            {roleLabel(user.role)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant={user.actif ? 'success' : 'destructive'}>
                            {user.actif ? 'Actif' : 'Inactif'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openEdit(user)}
                              className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                              title="Modifier"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => { setConfirmReset(user); setResetPassword(''); setResetPasswordConfirm(''); }}
                              className="p-2 rounded-md text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                              title="Réinitialiser mot de passe"
                            >
                              <KeyRound className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setConfirmToggle(user)}
                              className="p-2 rounded-md text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title={user.actif ? 'Désactiver' : 'Activer'}
                            >
                              <Power className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setConfirmDelete(user)}
                              className="p-2 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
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
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <span className="text-sm text-gray-500">
                Page {pagination.current_page} sur {pagination.last_page}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                  disabled={page >= pagination.last_page}
                  className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </Card>

        {/* Modal Création */}
        <Modal isOpen={modalMode === 'create'} onClose={closeModal} title="Nouvel utilisateur" size="lg">
          <form onSubmit={handleSubmit}>
            <ModalBody>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nom <span className="text-red-500">*</span></Label>
                  <Input value={form.nom} onChange={(e) => handleChange('nom', e.target.value)} className={formErrors.nom ? 'border-red-500' : ''} />
                  {formErrors.nom && <p className="text-red-500 text-sm mt-1">{formErrors.nom}</p>}
                </div>
                <div>
                  <Label>Prénom <span className="text-red-500">*</span></Label>
                  <Input value={form.prenom} onChange={(e) => handleChange('prenom', e.target.value)} className={formErrors.prenom ? 'border-red-500' : ''} />
                  {formErrors.prenom && <p className="text-red-500 text-sm mt-1">{formErrors.prenom}</p>}
                </div>
                <div className="col-span-2">
                  <Label>Email <span className="text-red-500">*</span></Label>
                  <Input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={formErrors.email ? 'border-red-500' : ''} />
                  {formErrors.email && <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>}
                </div>
                <div>
                  <Label>Mot de passe <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <Input 
                      type={showPassword ? 'text' : 'password'} 
                      value={form.mot_de_passe} 
                      onChange={(e) => handleChange('mot_de_passe', e.target.value)} 
                      className={formErrors.mot_de_passe ? 'border-red-500 pr-10' : 'pr-10'} 
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {formErrors.mot_de_passe && <p className="text-red-500 text-sm mt-1">{formErrors.mot_de_passe}</p>}
                </div>
                <div>
                  <Label>Confirmer le mot de passe <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <Input 
                      type={showPasswordConfirm ? 'text' : 'password'} 
                      value={form.mot_de_passe_confirmation} 
                      onChange={(e) => handleChange('mot_de_passe_confirmation', e.target.value)} 
                      className={formErrors.mot_de_passe_confirmation ? 'border-red-500 pr-10' : 'pr-10'} 
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {formErrors.mot_de_passe_confirmation && <p className="text-red-500 text-sm mt-1">{formErrors.mot_de_passe_confirmation}</p>}
                </div>
                <div>
                  <Label>Rôle <span className="text-red-500">*</span></Label>
                  <select value={form.role} onChange={(e) => handleChange('role', e.target.value)} className={"w-full h-10 rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" + (formErrors.role ? ' border-red-500' : ' border-gray-300')}>
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                  {formErrors.role && <p className="text-red-500 text-sm mt-1">{formErrors.role}</p>}
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.actif} onChange={(e) => handleChange('actif', e.target.checked)} className="rounded border-gray-300 text-teal-600 focus:ring-teal-500" />
                    <span className="text-sm text-gray-700">Compte actif</span>
                  </label>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeModal}>Annuler</Button>
                <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">
                  Créer
                </Button>
              </div>
            </ModalFooter>
          </form>
        </Modal>

        {/* Modal Édition */}
        <Modal isOpen={modalMode === 'edit'} onClose={closeModal} title="Modifier l'utilisateur" size="lg">
          <form onSubmit={handleSubmit}>
            <ModalBody>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nom <span className="text-red-500">*</span></Label>
                  <Input value={form.nom} onChange={(e) => handleChange('nom', e.target.value)} className={formErrors.nom ? 'border-red-500' : ''} />
                  {formErrors.nom && <p className="text-red-500 text-sm mt-1">{formErrors.nom}</p>}
                </div>
                <div>
                  <Label>Prénom <span className="text-red-500">*</span></Label>
                  <Input value={form.prenom} onChange={(e) => handleChange('prenom', e.target.value)} className={formErrors.prenom ? 'border-red-500' : ''} />
                  {formErrors.prenom && <p className="text-red-500 text-sm mt-1">{formErrors.prenom}</p>}
                </div>
                <div className="col-span-2">
                  <Label>Email <span className="text-red-500">*</span></Label>
                  <Input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={formErrors.email ? 'border-red-500' : ''} />
                  {formErrors.email && <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>}
                </div>
                <div>
                  <Label>Rôle</Label>
                  <select value={form.role} onChange={(e) => handleChange('role', e.target.value)} className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.actif} onChange={(e) => handleChange('actif', e.target.checked)} className="rounded border-gray-300 text-teal-600 focus:ring-teal-500" />
                    <span className="text-sm text-gray-700">Compte actif</span>
                  </label>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeModal}>Annuler</Button>
                <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">
                  Enregistrer
                </Button>
              </div>
            </ModalFooter>
          </form>
        </Modal>

        {/* Confirmation suppression */}
        <ConfirmModal
          isOpen={!!confirmDelete}
          onClose={() => setConfirmDelete(null)}
          onConfirm={() => handleDelete(confirmDelete.id)}
          title="Supprimer l'utilisateur"
          message={`Êtes-vous sûr de vouloir supprimer ${confirmDelete?.prenom} ${confirmDelete?.nom} ? Cette action est réversible.`}
          confirmText="Supprimer"
        />

        {/* Confirmation toggle actif */}
        <ConfirmModal
          isOpen={!!confirmToggle}
          onClose={() => setConfirmToggle(null)}
          onConfirm={() => handleToggleActif(confirmToggle.id)}
          title={confirmToggle?.actif ? "Désactiver l'utilisateur" : "Activer l'utilisateur"}
          message={`Êtes-vous sûr de vouloir ${confirmToggle?.actif ? 'désactiver' : 'activer'} ${confirmToggle?.prenom} ${confirmToggle?.nom} ?`}
          confirmText={confirmToggle?.actif ? 'Désactiver' : 'Activer'}
        />

        {/* Modal réinitialisation mot de passe */}
        <Modal isOpen={!!confirmReset} onClose={() => { setConfirmReset(null); setResetPassword(''); setResetPasswordConfirm(''); }} title="Réinitialiser le mot de passe" size="sm">
          <ModalBody>
            <p className="text-sm text-gray-500 mb-4">
              Nouveau mot de passe pour <strong>{confirmReset?.prenom} {confirmReset?.nom}</strong>
            </p>
            <div className="space-y-4">
              <div>
                <Label>Nouveau mot de passe <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Input 
                    type={showResetPassword ? 'text' : 'password'} 
                    value={resetPassword} 
                    onChange={(e) => setResetPassword(e.target.value)} 
                    minLength={8} 
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <Label>Confirmer le mot de passe <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Input 
                    type={showResetPasswordConfirm ? 'text' : 'password'} 
                    value={resetPasswordConfirm} 
                    onChange={(e) => setResetPasswordConfirm(e.target.value)} 
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPasswordConfirm(!showResetPasswordConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showResetPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => { setConfirmReset(null); setResetPassword(''); setResetPasswordConfirm(''); }}>Annuler</Button>
              <Button onClick={handleResetPassword} loading={submitting} className="bg-amber-600 hover:bg-amber-700 text-white">
                Réinitialiser
              </Button>
            </div>
          </ModalFooter>
        </Modal>
      </div>
    </div>
  );
}
