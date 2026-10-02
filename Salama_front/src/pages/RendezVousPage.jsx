import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, Calendar, RefreshCw, UserPlus, ExternalLink } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/Dialog.jsx';
import { ConfirmModal } from '../components/ui/Modal.jsx';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import { formatPersonName } from '../lib/utils.js';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { Spinner } from '../components/ui/Spinner.jsx';

const STATUTS = {
  'planifié': { label: 'Planifié', color: 'bg-blue-100 text-blue-800' },
  'confirmé': { label: 'Confirmé', color: 'bg-green-100 text-green-800' },
  'annulé': { label: 'Annulé', color: 'bg-red-100 text-red-800' },
  'effectué': { label: 'Effectué', color: 'bg-gray-100 text-gray-800' },
};

export default function RendezVousPage() {
  const navigate = useNavigate();
  const { setTransfer } = usePatientTransfer();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRdv, setEditingRdv] = useState(null);
  const [viewingRdv, setViewingRdv] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [searchPatient, setSearchPatient] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState([]);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [rdvErrors, setRdvErrors] = useState({});

  const [formData, setFormData] = useState({
    id_patient: '',
    id_utilisateur: '',
    date_rdv: '',
    heure_rdv: '09:00',
    motif: '',
    notes: '',
    statut: 'planifié',
  });

  const loadUtilisateurs = async () => {
    try {
      const res = await apiService.get('/utilisateurs/liste');
      if (res.success) setUtilisateurs(res.data || []);
    } catch { }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 15, search };
      if (filterStatut) params.statut = filterStatut;
      if (filterDate) { params.date_from = filterDate; params.date_to = filterDate; }
      const res = await apiService.getRdv(params);
      if (res.success) {
        setData(res.data.data || []);
        setTotalPages(res.data.last_page || 1);
      }
    } catch (err) {
      console.error('Erreur chargement rdv:', err);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [page, search, filterStatut, filterDate]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { setPage(1); }, [search, filterStatut, filterDate]);
  useEffect(() => { loadUtilisateurs(); }, []);

  useEffect(() => {
    if (!searchPatient || searchPatient.length < 2) { setPatientSearchResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const res = await apiService.searchPatients({ q: searchPatient, per_page: 10 });
        if (res.success) setPatientSearchResults(res.data?.data || res.data || []);
      } catch { }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchPatient]);

  const resetForm = () => {
    setFormData({ id_patient: '', id_utilisateur: '', date_rdv: '', heure_rdv: '09:00', motif: '', notes: '', statut: 'planifié' });
    setSearchPatient('');
    setPatientSearchResults([]);
    setRdvErrors({});
    setEditingRdv(null);
  };

  const handleEdit = (rdv) => {
    setEditingRdv(rdv);
    setFormData({
      id_patient: rdv.id_patient,
      id_utilisateur: rdv.id_utilisateur,
      date_rdv: rdv.date_rdv || '',
      heure_rdv: rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : '09:00',
      motif: rdv.motif || '',
      notes: rdv.notes || '',
      statut: rdv.statut || 'planifié',
    });
    setSearchPatient(rdv.patient?.nom_complet || '');
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const newErrors = {};
    if (!formData.id_patient) newErrors.id_patient = 'Le patient est obligatoire';
    if (!formData.id_utilisateur) newErrors.id_utilisateur = 'Le médecin est obligatoire';
    if (!formData.date_rdv) newErrors.date_rdv = 'La date est obligatoire';
    if (!formData.heure_rdv) newErrors.heure_rdv = "L'heure est obligatoire";
    if (!formData.motif?.trim()) newErrors.motif = 'Le motif est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setRdvErrors(newErrors);
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setRdvErrors({});
    try {
      const payload = {
        ...formData,
        heure_rdv: formData.heure_rdv + ':00',
      };
      const res = editingRdv
        ? await apiService.updateRdv(editingRdv.id, payload)
        : await apiService.createRdv(payload);
      if (res.success) {
        toast.success(editingRdv ? 'Rendez-vous modifié' : 'Rendez-vous créé');
        setIsModalOpen(false);
        resetForm();
        loadData();
      } else {
        toast.error(res.message || 'Erreur lors de l\'opération');
      }
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleStatutAction = async (id, action) => {
    try {
      const actions = { confirm: apiService.confirmRdv, cancel: apiService.cancelRdv, complete: apiService.completeRdv };
      const res = await actions[action](id);
      if (res.success) {
        toast.success(res.message || 'Statut mis à jour');
        loadData();
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch (err) {
      console.error('Action error:', err);
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.id) return;
    try {
      const res = await apiService.deleteRdv(deleteConfirm.id);
      if (res.success) {
        toast.success('Rendez-vous supprimé');
        setDeleteConfirm({ isOpen: false, id: null });
        loadData();
      } else {
        toast.error(res.message || 'Erreur lors de la suppression');
        setDeleteConfirm({ isOpen: false, id: null });
      }
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Erreur de connexion au serveur');
      setDeleteConfirm({ isOpen: false, id: null });
    }
  };

  const handleConsultPatient = (patient) => {
    setTransfer('consultation', patient, null, null);
    navigate('/consultations', { state: { prefillPatient: patient } });
  };

  const handleNewPatient = () => {
    const nameParts = searchPatient.trim().split(' ');
    const newPatient = {
      id: null,
      nom: nameParts.slice(1).join(' ') || '',
      prenom: nameParts[0] || searchPatient.trim(),
      nom_complet: searchPatient.trim(),
    };
    handleConsultPatient(newPatient);
  };

  const formatDate = (d) => {
    if (!d) return '-';
    try { return new Date(d).toLocaleDateString('fr-FR'); } catch { return d; }
  };

  const formatHeure = (h) => {
    if (!h) return '-';
    return h.substring(0, 5);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rendez-vous</h1>
          <p className="text-gray-500">Gestion des rendez-vous patients</p>
        </div>
        <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => { resetForm(); setIsModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Nouveau RDV
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Rechercher patient, motif..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="max-w-[200px]" />
            <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)} className="h-10 px-3 rounded-md border border-input bg-background text-sm max-w-[180px]">
              <option value="">Tous les statuts</option>
              {Object.entries(STATUTS).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
            </select>
            <Button variant="outline" size="sm" onClick={loadData} className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <Spinner size={32} className="mx-auto" />
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p className="text-lg font-medium">Aucun rendez-vous trouvé</p>
              <p className="text-sm mt-1">Modifiez vos filtres ou créez un nouveau rendez-vous</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Patient</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Heure</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Médecin</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Motif</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Statut</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((rdv) => (
                    <tr key={rdv.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{rdv.patient?.nom_complet || rdv.patient_nom_complet || 'Inconnu'}</td>
                      <td className="py-3 px-4">{formatDate(rdv.date_rdv)}</td>
                      <td className="py-3 px-4">{formatHeure(rdv.heure_rdv)}</td>
                      <td className="py-3 px-4">{rdv.utilisateur?.nom_complet || rdv.utilisateur_nom_complet || '-'}</td>
                      <td className="py-3 px-4 max-w-[200px] truncate">{rdv.motif}</td>
                      <td className="py-3 px-4">
                        <Badge className={STATUTS[rdv.statut]?.color || 'bg-gray-100 text-gray-800'}>
                          {STATUTS[rdv.statut]?.label || rdv.statut}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {rdv.statut === 'planifié' && (
                            <Button variant="ghost" size="sm" onClick={() => handleStatutAction(rdv.id, 'confirm')} className="text-green-600 hover:text-green-700 hover:bg-green-50" title="Confirmer">
                              <CheckCircle className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          {(rdv.statut === 'planifié' || rdv.statut === 'confirmé') && (
                            <Button variant="ghost" size="sm" onClick={() => handleStatutAction(rdv.id, 'complete')} className="text-gray-600 hover:text-gray-700 hover:bg-gray-50" title="Marquer effectué">
                              <Clock className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          {rdv.statut !== 'annulé' && rdv.statut !== 'effectué' && (
                            <Button variant="ghost" size="sm" onClick={() => handleStatutAction(rdv.id, 'cancel')} className="text-red-600 hover:text-red-700 hover:bg-red-50" title="Annuler">
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setViewingRdv(rdv)} className="text-blue-600 hover:text-blue-700 hover:bg-blue-50" title="Détails">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          {rdv.statut !== 'effectué' && rdv.statut !== 'annulé' && (
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(rdv)} className="text-amber-600 hover:text-amber-700 hover:bg-amber-50" title="Modifier">
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm({ isOpen: true, id: rdv.id })} className="text-red-600 hover:text-red-700 hover:bg-red-50" title="Supprimer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">Page {page} sur {totalPages}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" /> Précédent
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              Suivant <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal creation/edition */}
      <Dialog open={isModalOpen} onOpenChange={(v) => { if (!v) { setIsModalOpen(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRdv ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Patient <span className="text-red-500">*</span></label>
              <div className="relative">
                <Input
                  placeholder="Rechercher un patient..."
                  value={searchPatient}
                  onChange={(e) => { setSearchPatient(e.target.value); setFormData({ ...formData, id_patient: '' }); setShowPatientDropdown(true); if (rdvErrors.id_patient) setRdvErrors({ ...rdvErrors, id_patient: undefined }); }}
                  onFocus={() => setShowPatientDropdown(true)}
                  onBlur={() => setTimeout(() => setShowPatientDropdown(false), 200)}
                  className={rdvErrors.id_patient ? 'border-red-500' : ''}
                />
                {showPatientDropdown && searchPatient.length >= 2 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-72 overflow-y-auto">
                    {patientSearchResults.length > 0 ? (
                      patientSearchResults.map((p) => (
                        <div key={p.id} className="flex items-center border-b last:border-0 hover:bg-gray-50">
                          <button
                            type="button"
                            className="flex-1 text-left px-4 py-2.5 text-sm"
                            onClick={() => {
                              setFormData({ ...formData, id_patient: p.id });
                              setSearchPatient(formatPersonName(p));
                              setShowPatientDropdown(false);
                              if (rdvErrors.id_patient) setRdvErrors({ ...rdvErrors, id_patient: undefined });
                            }}
                          >
                            <span className="font-medium">{formatPersonName(p)}</span>
                            {p.phone && <span className="text-gray-500 ml-2">{p.phone}</span>}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConsultPatient(p)}
                            className="px-3 py-2.5 text-xs text-teal-600 hover:text-teal-800 hover:bg-teal-50 font-medium flex items-center gap-1 border-l"
                            title="Consulter ce patient"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Consulter
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-sm text-gray-500">
                        Aucun patient trouvé pour "{searchPatient}"
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleNewPatient}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-teal-700 hover:bg-teal-50 font-medium border-t"
                    >
                      <UserPlus className="h-4 w-4" />
                      Nouveau patient : "{searchPatient.trim()}" → Consultation
                    </button>
                  </div>
                )}
              </div>
              {rdvErrors.id_patient && <p className="text-red-500 text-sm mt-1">{rdvErrors.id_patient}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Médecin <span className="text-red-500">*</span></label>
              <select
                value={formData.id_utilisateur}
                onChange={(e) => { setFormData({ ...formData, id_utilisateur: e.target.value }); if (rdvErrors.id_utilisateur) setRdvErrors({ ...rdvErrors, id_utilisateur: undefined }); }}
                className={"w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" + (rdvErrors.id_utilisateur ? ' border-red-500' : ' border-gray-300')}
              >
                <option value="">Sélectionner un médecin</option>
                {utilisateurs.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.prenom} {u.nom} ({u.role_libelle || u.role})
                  </option>
                ))}
              </select>
              {rdvErrors.id_utilisateur && <p className="text-red-500 text-sm mt-1">{rdvErrors.id_utilisateur}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date <span className="text-red-500">*</span></label>
                <Input type="date" value={formData.date_rdv} onChange={(e) => { setFormData({ ...formData, date_rdv: e.target.value }); if (rdvErrors.date_rdv) setRdvErrors({ ...rdvErrors, date_rdv: undefined }); }} className={rdvErrors.date_rdv ? 'border-red-500' : ''} />
                {rdvErrors.date_rdv && <p className="text-red-500 text-sm mt-1">{rdvErrors.date_rdv}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Heure <span className="text-red-500">*</span></label>
                <Input type="time" value={formData.heure_rdv} onChange={(e) => { setFormData({ ...formData, heure_rdv: e.target.value }); if (rdvErrors.heure_rdv) setRdvErrors({ ...rdvErrors, heure_rdv: undefined }); }} className={rdvErrors.heure_rdv ? 'border-red-500' : ''} />
                {rdvErrors.heure_rdv && <p className="text-red-500 text-sm mt-1">{rdvErrors.heure_rdv}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Motif <span className="text-red-500">*</span></label>
              <textarea
                value={formData.motif}
                onChange={(e) => { setFormData({ ...formData, motif: e.target.value }); if (rdvErrors.motif) setRdvErrors({ ...rdvErrors, motif: undefined }); }}
                className={"w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[60px]" + (rdvErrors.motif ? ' border-red-500' : ' border-gray-300')}
                placeholder="Motif du rendez-vous"
              />
              {rdvErrors.motif && <p className="text-red-500 text-sm mt-1">{rdvErrors.motif}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[60px]"
                placeholder="Notes additionnelles (optionnel)"
              />
            </div>

            {editingRdv && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                <select
                  value={formData.statut}
                  onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(STATUTS).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => { setIsModalOpen(false); resetForm(); }}>Annuler</Button>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>
              {editingRdv ? 'Modifier' : 'Créer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal détails */}
      <Dialog open={!!viewingRdv} onOpenChange={(v) => { if (!v) setViewingRdv(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Détails du rendez-vous</DialogTitle>
          </DialogHeader>
          {viewingRdv && (
            <div className="space-y-3 py-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Patient :</span>
                <span className="font-medium">{viewingRdv.patient?.nom_complet || 'Inconnu'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Médecin :</span>
                <span className="font-medium">{viewingRdv.utilisateur?.nom_complet || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date :</span>
                <span className="font-medium">{formatDate(viewingRdv.date_rdv)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Heure :</span>
                <span className="font-medium">{formatHeure(viewingRdv.heure_rdv)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Motif :</span>
                <span className="font-medium">{viewingRdv.motif}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Statut :</span>
                <Badge className={STATUTS[viewingRdv.statut]?.color}>{STATUTS[viewingRdv.statut]?.label}</Badge>
              </div>
              {viewingRdv.notes && (
                <div>
                  <span className="text-gray-600 block mb-1">Notes :</span>
                  <p className="text-sm bg-gray-50 rounded-lg p-3">{viewingRdv.notes}</p>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-500">
                <span>Créé le {formatDate(viewingRdv.created_at)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le rendez-vous"
        message="Êtes-vous sûr de vouloir supprimer ce rendez-vous ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
      />
    </div>
  );
}
