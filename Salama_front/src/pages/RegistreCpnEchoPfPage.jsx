import { useState, useEffect, useCallback, useRef } from 'react';
import { ConfirmModal, AlertModal } from '../components/ui/Modal.jsx';
import { 
  Plus, 
  Eye,
  Edit, 
  Trash2, 
  Calendar, 
  Search, 
  Filter, 
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Users,
  Heart,
  Activity,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import RegistreCpnEchoModal from '../components/RegistreCpnEchoModal.jsx';
import RegistreCpnEchoDetailsModal from '../components/RegistreCpnEchoDetailsModal.jsx';

import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import apiService from '../services/apiService.js';

import { formatDate } from '../lib/utils.js';

export default function RegistreCpnEchoPfPage() {
  const { personnel } = usePersonnel();
  const { transferData, clearTransfer } = usePatientTransfer();
  const transferHandled = useRef(false);
  
  // États
  const [activeTab, setActiveTab] = useState('cpn'); // 'cpn' | 'echo' - utilisé uniquement pour positionner le formulaire
  const [defaultValues, setDefaultValues] = useState(null);
  const [defaultTab, setDefaultTab] = useState('cpn');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [rdvStatus, setRdvStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [stats, setStats] = useState({ total: 0, ce_mois: 0, avec_rdv: 0, prochain_rdv: 0 });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, entry: null });
  const [alert, setAlert] = useState({ isOpen: false, message: '', variant: 'info' });

  // Debounce pour la recherche
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Charger les données selon l'onglet actif
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: page,
        per_page: 15,
        search: debouncedSearch,
        date_debut: dateDebut,
        date_fin: dateFin,
        rdv_status: rdvStatus,
      };
      
      let response = await apiService.getRegistreCpnEcho(params);
      
      if (response.success) {
        setData(response.data.data || []);
        setTotalPages(response.data.last_page || 1);
        setTotalItems(response.data.total || 0);
      } else {
        setError('Erreur lors du chargement des données');
      }
    } catch (err) {
      console.error('Fetch data error:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, dateDebut, dateFin, rdvStatus]);

  const loadStats = useCallback(async () => {
    try {
      let response = await apiService.getStatistiquesCpnEcho();
      
      if (response.success) {
        // Adapter les statistiques pour l'affichage
        const cpnEchoStats = response.data;
        setStats({
          total: cpnEchoStats.total,
          ce_mois: 0, // À implémenter si nécessaire
          avec_rdv: cpnEchoStats.cpn?.rdv_aujourdhui + cpnEchoStats.echo?.rdv_aujourdhui || 0,
          prochain_rdv: cpnEchoStats.cpn?.rdv_avenir + cpnEchoStats.echo?.rdv_avenir || 0,
        });
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
    loadStats();
  }, [loadData, loadStats]);

  // Détecter les données de transfert au montage
  useEffect(() => {
    if (
      !transferHandled.current &&
      (transferData?.statut === 'echographie' || transferData?.statut === 'consultation_prenatale' || transferData?.statut === 'planification_familiale')
    ) {
      transferHandled.current = true;
      const p = transferData.patient || {};
      const tel = p.telephone || p.phone || '';
      const addr = p.adresse || p.address || '';
      const prof = p.profession || '';
      const addTelProf = [addr, tel, prof].filter(Boolean).join(' / ');
      setDefaultValues({
        nom:         p.nom         || '',
        prenom:      p.prenom      || '',
        nom_et_prenom: `${p.prenom || ''} ${p.nom || ''}`.trim(),
        age:         p.age         || '',
        adresse:     p.adresse     || p.address || '',
        profession:  p.profession  || '',
        telephone:   p.telephone   || p.phone   || '',
        add_tel_prof: addTelProf   || tel,
        // Agent de santé issu de l'équipe de garde de la consultation
        agent_sante: transferData.agent_sante || transferData.equipe_garde || '',
        // Date du prochain RDV saisie dans la consultation
        rdv:         transferData.rdv || transferData.prochain_rdv || transferData.follow_up_date || '',
      });
      const targetTab = transferData.statut === 'echographie' ? 'echo' : 'cpn';
      setDefaultTab(targetTab);
      setActiveTab(targetTab);
      setIsModalOpen(true);
      clearTransfer();
    }
  }, [transferData]);

  // Gérer le changement d'onglet
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1); // Réinitialiser la page
    setSearch(''); // Réinitialiser la recherche
    setDateDebut(''); // Réinitialiser les filtres
    setDateFin('');
    setRdvStatus('');
  };

  // Ajouter une nouvelle entrée
  const handleAddEntry = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  // Modifier une entrée
  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleViewDetails = (entry) => {
    setSelectedEntry(entry);
    setIsDetailsOpen(true);
  };

  // Supprimer une entrée
  const handleDeleteClick = (entry) => {
    setDeleteConfirm({ isOpen: true, entry });
  };

  const handleDeleteConfirm = async () => {
    const entry = deleteConfirm.entry;
    if (!entry) return;

    try {
      let response = await apiService.deleteRegistreCpnEcho(entry.id);

      if (response.success) {
        loadData();
        loadStats();
        setDeleteConfirm({ isOpen: false, entry: null });
      } else {
        setDeleteConfirm({ isOpen: false, entry: null });
        setAlert({ isOpen: true, message: 'Erreur lors de la suppression', variant: 'error' });
      }
    } catch (err) {
      console.error('Delete error:', err);
      setDeleteConfirm({ isOpen: false, entry: null });
      setAlert({ isOpen: true, message: 'Erreur de connexion au serveur', variant: 'error' });
    }
  };

  // Gérer le succès de la modal
  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    loadData();
    loadStats();
  };

  // Formater la date
  const formatDateCell = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  // Obtenir la couleur de l'onglet
  const getTabColor = (tab) => {
    if (activeTab === tab) {
      switch (tab) {
        case 'cpn': return 'bg-teal-600 text-white';
        case 'echo': return 'bg-purple-600 text-white';
        default: return 'bg-gray-600 text-white';
      }
    }
    return 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50';
  };

  const resetFilters = () => {
    setSearch('');
    setDateDebut('');
    setDateFin('');
    setRdvStatus('');
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registre CPN / Echo</h1>
          <p className="text-gray-600 mt-1">
            Gestion des registres de consultations prénatales et échographies
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadData} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button onClick={handleAddEntry} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau
          </Button>
        </div>
      </div>


      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ce mois</p>
                <p className="text-2xl font-bold text-gray-900">{stats.ce_mois}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avec RDV</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avec_rdv}</p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">RDV prochains</p>
                <p className="text-2xl font-bold text-gray-900">{stats.prochain_rdv}</p>
              </div>
              <AlertCircle className={`h-8 w-8 ${stats.prochain_rdv > 0 ? 'text-orange-600' : 'text-gray-400'}`} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex items-center gap-2"
              />
            </div>
            <div>
              <Input
                type="date"
                placeholder="Date début"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div>
              <Input
                type="date"
                placeholder="Date fin"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
            <div>
              <Select value={rdvStatus} onValueChange={setRdvStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Statut RDV" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous</SelectItem>
                  <SelectItem value="avec_rdv">Avec RDV</SelectItem>
                  <SelectItem value="sans_rdv">Sans RDV</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={resetFilters} size="sm">
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mx-auto mb-4">
                <Heart className="h-12 w-12" />
              </div>
              <p className="text-gray-600">Aucun enregistrement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                          <TableHead>Date</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Prénom</TableHead>
                    <TableHead>Âge</TableHead>
                    <TableHead>Tél</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>RDV</TableHead>
                    <TableHead>DPA</TableHead>
                    <TableHead>G P A</TableHead>
                    <TableHead>SA</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.id}>
                        <>
                          <TableCell>{formatDateCell(item.date_registre)}</TableCell>
                          <TableCell className="font-medium">{item.nom}</TableCell>
                          <TableCell>{item.prenom}</TableCell>
                          <TableCell>{item.age || '-'}</TableCell>
                          <TableCell>{item.telephone || '-'}</TableCell>
                          <TableCell>{item.type || 'Non spécifié'}</TableCell>
                          <TableCell>{item.type === 'Échographie' ? formatDateCell(item.rdv_echo) : formatDateCell(item.rdv_cpn)}</TableCell>
                          <TableCell>{item.type === 'Échographie' ? formatDateCell(item.dpa_echo) : formatDateCell(item.dpa)}</TableCell>
                          <TableCell>{item.gestite || '-'} / {item.parite || '-'} / {item.avortement || '-'}</TableCell>
                          <TableCell>{item.sa || '-'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleViewDetails(item)}
                                title="Voir les détails"
                                className="text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditEntry(item)}
                                title="Modifier"
                                className="text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteClick(item)}
                                title="Supprimer"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </>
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
            Affichage de {((page - 1) * 15) + 1} à {Math.min(page * 15, totalItems)} sur {totalItems} entrées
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

      {/* Modals */}
      <RegistreCpnEchoModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); }}
        onSuccess={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); loadData(); }}
        editingEntry={editingEntry}
        defaultValues={defaultValues}
        defaultTab={defaultTab}
        mode={activeTab}
      />

      <RegistreCpnEchoDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => { setIsDetailsOpen(false); setSelectedEntry(null); }}
        registre={selectedEntry}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, entry: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'entrée"
        message="Êtes-vous sûr de vouloir supprimer cette entrée ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* Modal d'alerte */}
      <AlertModal
        isOpen={alert.isOpen}
        onClose={() => setAlert({ isOpen: false, message: '', variant: 'info' })}
        message={alert.message}
        variant={alert.variant}
      />
    </div>
  );
}
