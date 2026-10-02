import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal, Modal, ModalHeader, ModalBody, ModalFooter } from '../components/ui/Modal.jsx';
import { Plus, Edit, Trash2, Search, ChevronLeft, ChevronRight, Eye, FileText, Calendar, Clock, Pill, RefreshCw, ClipboardList } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import TraitementModal from '../components/TraitementModal.jsx';
import TraitementDetailModal from '../components/TraitementDetailModal.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';

export default function TraitementsPage() {
  const { transferData, clearTransfer } = usePatientTransfer();
  const navigate = useNavigate();
  const transferHandled = useRef(false);
  // États
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [statutFilter, setStatutFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [defaultValues, setDefaultValues] = useState(null);
  const [stats, setStats] = useState({ total: 0, ce_mois: 0, cette_semaine: 0 });
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);

  // Charger les données
  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dataRes, statsRes] = await Promise.all([
        apiService.getTraitements({ 
          search, 
          date_debut: dateDebut, 
          date_fin: dateFin, 
          statut: statutFilter,
          page, 
          per_page: 15 
        }),
        apiService.getStatistiquesTraitements()
      ]);
      
      if (dataRes && dataRes.success) {
        const list = Array.isArray(dataRes.data)
          ? dataRes.data
          : (dataRes.data?.data || []);
        setData(list);
        setTotal(dataRes.data?.total !== undefined ? dataRes.data.total : list.length);
        setTotalPages(dataRes.data?.last_page || 1);
        setError('');
      } else {
        setError(dataRes?.message || 'Erreur lors du chargement des données');
      }
      
      if (statsRes && statsRes.success) {
        setStats(statsRes.data || { total: 0, ce_mois: 0, cette_semaine: 0 });
      }
    } catch (err) {
      console.error('Fetch data error:', err);
      setError(err?.message || 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [page, search, dateDebut, dateFin, statutFilter]);

  // Effets
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Détecter les données de transfert au montage
  useEffect(() => {
    if (
      !transferHandled.current &&
      (transferData?.statut === 'hospitalise' || transferData?.statut === 'traitement_continue')
    ) {
      transferHandled.current = true;
      const p = transferData.patient || {};
      const sv = transferData.signes_vitaux || {};
      setDefaultValues({
        patient_id:  p.id              || transferData.patient_id || '',
        patient:     p,
        nom:         p.nom         || '',
        prenom:      p.prenom      || '',
        age:         p.age         || '',
        sexe:        p.sexe        || p.gender || '',
        adresse:     p.adresse     || p.address || '',
        profession:  p.profession  || '',
        telephone:   p.telephone   || p.phone || '',
        ta:          sv.ta         || sv.tension || '',
        temperature: sv.temperature || '',
        spo2:        sv.spo2        || '',
        fc:          sv.fc          || '',
        glycemie:    sv.glycemie    || '',
        statut:      transferData.statut,
      });
      setEditingEntry(null);
      setIsModalOpen(true);
      clearTransfer();
    }
  }, [transferData]);

  // Gestion du modal
  const handleAddEntryClick = () => {
    setIsTypeModalOpen(true);
  };

  const handleSelectType = (type) => {
    setIsTypeModalOpen(false);
    setEditingEntry(null);
    setDefaultValues({ statut: type });
    setIsModalOpen(true);
  };

  const handleAddEntry = () => {
    setEditingEntry(null);
    setDefaultValues(null);
    setIsModalOpen(true);
  };

  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleViewDetails = (entry) => {
    setViewingEntry(entry);
  };

  // Le plan de traitement a sa propre page : édition du plan et suivi des
  // constantes s'y font sans quitter le module.
  const handleViewPlan = (entry) => {
    navigate(`/traitements/${entry.id}/plan`);
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    loadData();
  };

  // Suppression
  const handleDeleteClick = (id) => {
    setDeleteConfirm({ isOpen: true, id });
  };

  const handleDeleteConfirm = async () => {
    const id = deleteConfirm.id;
    if (!id) return;
    
    try {
      const res = await apiService.deleteTraitement(id);
      if (res.success) {
        toast.success('Dossier supprimé');
        loadData();
        setDeleteConfirm({ isOpen: false, id: null });
      } else {
        setDeleteConfirm({ isOpen: false, id: null });
        toast.error('Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Delete error:', err);
      setDeleteConfirm({ isOpen: false, id: null });
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Formater la date
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  };

  // Réinitialiser la page quand les filtres changent
  useEffect(() => {
    setPage(1);
  }, [search, dateDebut, dateFin]);

  const resetFilters = () => {
    setSearch('');
    setDateDebut('');
    setDateFin('');
    setStatutFilter('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registre des Traitements</h1>
          <p className="text-gray-600 mt-1">
            Gestion des dossiers de traitement
          </p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={data.map(d => ({ Patient: `${d.nom} ${d.prenom}`, Téléphone: d.telephone || '', Type: d.type_traitement || '', Médicaments: d.medicaments || '', Statut: d.statut || '', Date: d.date_traitement || '' }))} fileName="traitements" title="Traitements" variant="outline" size="sm" />
          <Button variant="outline" onClick={loadData} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button onClick={handleAddEntryClick} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau Dossier
          </Button>
        </div>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3 p-3 sm:p-4">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">Total traitements</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
              <Pill className="h-6 w-6 sm:h-8 sm:w-8 text-teal-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 p-3 sm:p-4">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">Ce mois</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.ce_mois}</p>
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-teal-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 p-3 sm:p-4">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">Cette semaine</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.cette_semaine}</p>
              <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="text-sm"
              />
            </div>
            <div>
              <Input
                type="date"
                placeholder="Date début"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
                className="text-sm"
              />
            </div>
            <div>
              <Input
                type="date"
                placeholder="Date fin"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
                className="text-sm"
              />
            </div>
            <div className="flex items-end">
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                value={statutFilter}
                onChange={(e) => setStatutFilter(e.target.value)}
              >
                <option value="">Tous les types</option>
                <option value="traitement_continue">Traitement continu</option>
                <option value="hospitalise">Hospitalisation</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={resetFilters} size="sm" className="w-full sm:w-auto">
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          {loading ? (
            <div className="text-center py-8">
              <Spinner size={32} className="mx-auto" />
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600">{error}</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Aucun dossier de traitement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {/* <TableHead className="hidden sm:table-cell">#</TableHead> */}
                    <TableHead>Nom</TableHead>
                    <TableHead className="hidden sm:table-cell">Prénom</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="hidden md:table-cell">Âge</TableHead>
                    <TableHead className="hidden lg:table-cell">Téléphone</TableHead>
                    <TableHead className="hidden xl:table-cell">TA</TableHead>
                    <TableHead className="hidden xl:table-cell">T°</TableHead>
                    <TableHead className="hidden xl:table-cell">SpO2</TableHead>
                    <TableHead className="hidden xl:table-cell">FC</TableHead>
                    <TableHead className="hidden xl:table-cell">Glyc.</TableHead>
                    <TableHead className="hidden lg:table-cell">Nb Méd.</TableHead>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((entry, index) => (
                    <TableRow key={entry.id}>
                      {/* <TableCell className="hidden sm:table-cell">{((page - 1) * 15) + index + 1}</TableCell> */}
                      <TableCell className="font-medium">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                          <span>{entry.nom}</span>
                          <span className="sm:hidden text-xs text-gray-500">{entry.prenom}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{entry.prenom}</TableCell>
                      <TableCell>
                        {entry.statut === 'hospitalise' ? (
                          <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">Hospitalisé</Badge>
                        ) : entry.statut === 'observation' ? (
                          <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-xs">Observation</Badge>
                        ) : entry.statut === 'echographie' ? (
                          <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">Échographie</Badge>
                        ) : (
                          <Badge className="bg-teal-100 text-teal-700 border-teal-200 text-xs">Continu</Badge>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{entry.age || '-'}</TableCell>
                      <TableCell className="hidden lg:table-cell">{entry.telephone || '-'}</TableCell>
                      <TableCell className="hidden xl:table-cell">{entry.ta || '-'}</TableCell>
                      <TableCell className="hidden xl:table-cell">{entry.temperature || '-'}</TableCell>
                      <TableCell className="hidden xl:table-cell">{entry.spo2 || '-'}</TableCell>
                      <TableCell className="hidden xl:table-cell">{entry.fc || '-'}</TableCell>
                      <TableCell className="hidden xl:table-cell">{entry.glycemie || '-'}</TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline">
                          {entry.traitements?.length || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{formatDate(entry.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(entry)}
                            className="flex items-center gap-1"
                            title="Voir les détails"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewPlan(entry)}
                            title="Ouvrir le plan de traitement et le suivi des constantes"
                            className="flex items-center gap-1 text-teal-700 hover:bg-teal-50"
                          >
                            <ClipboardList className="h-3 w-3" />
                            {/* <span className="hidden xl:inline">Plan de traitement</span> */}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditEntry(entry)}
                            className="flex items-center gap-1"
                            title="Modifier"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            title="Supprimer"
                            onClick={() => handleDeleteClick(entry.id)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Affichage de {((page - 1) * 15) + 1} à {Math.min(page * 15, total)} sur {total} dossiers
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm text-gray-600">
              Page {page} sur {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <TraitementModal
          isOpen={isModalOpen}
          editingEntry={editingEntry}
          defaultValues={defaultValues}
          statut={editingEntry?.statut || defaultValues?.statut}
          onClose={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); }}
          onSuccess={async (updatedEntry) => {
            setIsModalOpen(false);
            setEditingEntry(null);
            setDefaultValues(null);
            if (updatedEntry) {
              setData((current) => current.map((item) => item.id === updatedEntry.id ? updatedEntry : item));
              setViewingEntry((current) => current?.id === updatedEntry.id ? updatedEntry : current);
            }
            await loadData();
          }}
        />
      )}

      {/* Modal de détail */}
      <TraitementDetailModal
        isOpen={!!viewingEntry}
        onClose={() => setViewingEntry(null)}
        entry={viewingEntry}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le dossier"
        message="Êtes-vous sûr de vouloir supprimer ce dossier de traitement ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* Modal de Sélection du Type de Traitement */}
      <Modal isOpen={isTypeModalOpen} onClose={() => setIsTypeModalOpen(false)} size="sm">
        <ModalHeader>
          <h2 className="text-lg font-semibold text-gray-900">Nouveau Dossier</h2>
        </ModalHeader>
        <ModalBody>
          <p className="text-sm text-gray-500 mb-4">Sélectionnez le type de traitement :</p>
          <div className="grid grid-cols-1 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center justify-center gap-2 border-2 hover:border-teal-500 hover:bg-teal-50"
              onClick={() => handleSelectType('traitement_continue')}
            >
              <Pill className="h-6 w-6 text-teal-600" />
              <span className="font-medium text-gray-900">Traitement Continu</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center justify-center gap-2 border-2 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => handleSelectType('hospitalise')}
            >
              <FileText className="h-6 w-6 text-blue-600" />
              <span className="font-medium text-gray-900">Hospitalisation</span>
            </Button>
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
}
