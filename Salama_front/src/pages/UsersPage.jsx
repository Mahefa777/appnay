import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import { Search, Plus, Pencil, Trash2, Power, KeyRound, ChevronLeft, ChevronRight, Users, Eye, EyeOff } from 'lucide-react';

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

export default function UsersPage() {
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

  // ── Chargement ─────────────────────────────────────────────────────────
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

  useEffect(() => { fetchPersonnels(); }, [fetchPersonnels]);
  useEffect(() => { setPage(1); }, [search, posteFilter]);

  // ── Modals ─────────────────────────────────────────────────────────────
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

  // ── Création / Édition ─────────────────────────────────────────────────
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
    setFormErrors({});
    setSubmitting(true);
    try {
      let res;
      if (modalMode === 'create') {
        if (form.password !== form.password_confirmation) {
          toast.error('Les mots de passe ne correspondent pas');
          return;
        }
        res = await apiService.createUtilisateur({
          nom: form.nom,
          prenom: form.prenom,
          email: form.email || undefined,
          poste: form.poste,
          is_active: form.is_active,
          password: form.password,
          password_confirmation: form.password_confirmation,
        });
        if (res.success) { toast.success('Personnel créé avec succès'); closeModal(); fetchPersonnels(); }
        else toast.error(res.message || 'Erreur de création');
      } else {
        const data = { nom: form.nom, prenom: form.prenom, email: form.email, poste: form.poste, is_active: form.is_active };
        res = await apiService.updateUtilisateur(selectedUser.id, data);
        if (res.success) { toast.success('Personnel mis à jour'); closeModal(); fetchPersonnels(); }
        else toast.error(res.message || 'Erreur de mise à jour');
      }
    } catch {
      toast.error('Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Suppression ────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      const res = await apiService.deleteUtilisateur(id);
      if (res.success) { toast.success('Personnel supprimé'); setConfirmDelete(null); fetchPersonnels(); }
      else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur de suppression'); }
  };

  // ── Toggle actif ───────────────────────────────────────────────────────
  const handleToggleActif = async (id) => {
    try {
      const res = await apiService.toggleUtilisateurActif(id);
      if (res.success) { toast.success(res.message); setConfirmToggle(null); fetchPersonnels(); }
      else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur'); }
  };

  // ── Reset mot de passe ─────────────────────────────────────────────────
  const handleResetPassword = async () => {
    if (resetPwd !== resetPwdConfirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (resetPwd.length < 6) { toast.error('Minimum 6 caractères'); return; }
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
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg">
            <Users className="h-6 w-6 text-teal-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Personnel</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {pagination.total} membre(s) — Personnel de votre établissement
            </p>
          </div>
        </div>
        <Button onClick={openCreate} className="bg-teal-600 hover:bg-teal-700 text-white">
          <Plus className="h-4 w-4 mr-2" /> Ajouter un membre
        </Button>
      </div>

      {/* Tableau */}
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
              value={posteFilter}
              onChange={(e) => setPosteFilter(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Tous les postes</option>
              {POSTES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nom</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Prénom</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Poste</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Statut</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500">
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-teal-600" />
                        Chargement...
                      </div>
                    </td>
                  </tr>
                ) : personnels.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500">
                      Aucun personnel trouvé dans votre établissement
                    </td>
                  </tr>
                ) : (
                  personnels.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{user.nom}</td>
                      <td className="px-4 py-3 text-gray-700">{user.prenom}</td>
                      <td className="px-4 py-3 text-gray-500">{user.email || '—'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={POSTE_BADGE[user.poste] || 'default'}>
                          {POSTES.find(p => p.value === user.poste)?.label || user.poste}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={isActive(user) ? 'success' : 'destructive'}>
                          {isActive(user) ? 'Actif' : 'Inactif'}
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
                            onClick={() => { setConfirmReset(user); setResetPwd(''); setResetPwdConfirm(''); }}
                            className="p-2 rounded-md text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                            title="Réinitialiser le mot de passe"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setConfirmToggle(user)}
                            className="p-2 rounded-md text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title={isActive(user) ? 'Désactiver' : 'Activer'}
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

      {/* ── Modal Création ── */}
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
              <div>
                <Label>Poste <span className="text-red-500">*</span></Label>
                <select
                  value={form.poste}
                  onChange={e => handleChange('poste', e.target.value)}
                  className={"w-full h-10 rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" + (formErrors.poste ? ' border-red-500' : ' border-gray-300')}
                >
                  {POSTES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
                {formErrors.poste && <p className="text-red-500 text-sm mt-1">{formErrors.poste}</p>}
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={e => handleChange('is_active', e.target.checked)}
                    className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-sm text-gray-700">Compte actif</span>
                </label>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeModal}>Annuler</Button>
              <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">Créer</Button>
            </div>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Modal Édition ── */}
      <Modal isOpen={modalMode === 'edit'} onClose={closeModal} title="Modifier le personnel" size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nom <span className="text-red-500">*</span></Label>
                <Input value={form.nom} onChange={e => handleChange('nom', e.target.value)} className={formErrors.nom ? 'border-red-500' : ''} />
                {formErrors.nom && <p className="text-red-500 text-sm mt-1">{formErrors.nom}</p>}
              </div>
              <div>
                <Label>Prénom <span className="text-red-500">*</span></Label>
                <Input value={form.prenom} onChange={e => handleChange('prenom', e.target.value)} className={formErrors.prenom ? 'border-red-500' : ''} />
                {formErrors.prenom && <p className="text-red-500 text-sm mt-1">{formErrors.prenom}</p>}
              </div>
              <div className="col-span-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} />
              </div>
              <div>
                <Label>Poste</Label>
                <select
                  value={form.poste}
                  onChange={e => handleChange('poste', e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {POSTES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={e => handleChange('is_active', e.target.checked)}
                    className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-sm text-gray-700">Compte actif</span>
                </label>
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

      {/* ── Confirmation suppression ── */}
      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => handleDelete(confirmDelete.id)}
        title="Supprimer le personnel"
        message={`Êtes-vous sûr de vouloir supprimer ${confirmDelete?.prenom} ${confirmDelete?.nom} ?`}
        confirmText="Supprimer"
      />

      {/* ── Confirmation toggle ── */}
      <ConfirmModal
        isOpen={!!confirmToggle}
        onClose={() => setConfirmToggle(null)}
        onConfirm={() => handleToggleActif(confirmToggle.id)}
        title={isActive(confirmToggle ?? {}) ? "Désactiver le compte" : "Activer le compte"}
        message={`Êtes-vous sûr de vouloir ${isActive(confirmToggle ?? {}) ? 'désactiver' : 'activer'} ${confirmToggle?.prenom} ${confirmToggle?.nom} ?`}
        confirmText={isActive(confirmToggle ?? {}) ? 'Désactiver' : 'Activer'}
      />

      {/* ── Modal reset mot de passe ── */}
      <Modal
        isOpen={!!confirmReset}
        onClose={() => { setConfirmReset(null); setResetPwd(''); setResetPwdConfirm(''); }}
        title="Réinitialiser le mot de passe"
        size="sm"
      >
        <ModalBody>
          <p className="text-sm text-gray-500 mb-4">
            Nouveau mot de passe pour <strong>{confirmReset?.prenom} {confirmReset?.nom}</strong>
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
    </div>
  );
}
