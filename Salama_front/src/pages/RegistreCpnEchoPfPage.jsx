import { useState, useEffect, useCallback, useRef } from 'react';
import { ConfirmModal, AlertModal } from '../components/ui/Modal.jsx';
import { 
  Plus, 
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
import RegistrePfModal from '../components/RegistrePfModal.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import apiService from '../services/apiService.js';
import registrePfService from '../services/registrePfService.js';
import { formatDate } from '../lib/utils.js';

export default function RegistreCpnEchoPfPage() {
  const { personnel } = usePersonnel();
  const { transferData, clearTransfer } = usePatientTransfer();
  const transferHandled = useRef(false);
  
  // États
  const [activeTab, setActiveTab] = useState('cpn'); // 'cpn' | 'echo' | 'pf'
  const [defaultValues, setDefaultValues] = useState(null);
  const [defaultTab, setDefaultTab] = useState('cpn');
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
      
      let response;
      if (activeTab === 'pf') {
        response = await registrePfService.getRegistrePf(params);
      } else {
        // CPN et Echo utilisent la même source de données unifiée
        response = await apiService.getRegistreCpnEcho(params);
      }
      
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
  }, [activeTab, page, debouncedSearch, dateDebut, dateFin, rdvStatus]);

  // Charger les statistiques selon l'onglet actif
  const loadStats = useCallback(async () => {
    try {
      let response;
      if (activeTab === 'pf') {
        response = await registrePfService.getStatistiques();
      } else {
        // CPN et Echo utilisent la même source de données unifiée
        response = await apiService.getStatistiquesCpnEcho();
      }
      
      if (response.success) {
        if (activeTab === 'pf') {
          setStats(response.data);
        } else {
          // Adapter les statistiques pour l'affichage
          const cpnEchoStats = response.data;
          setStats({
            total: cpnEchoStats.total,
            ce_mois: 0, // À implémenter si nécessaire
            avec_rdv: cpnEchoStats.cpn?.rdv_aujourdhui + cpnEchoStats.echo?.rdv_aujourdhui || 0,
            prochain_rdv: cpnEchoStats.cpn?.rdv_avenir + cpnEchoStats.echo?.rdv_avenir || 0,
          });
        }
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  }, [activeTab]);

  // Recharger les données au changement d'onglet
  useEffect(() => {
    loadData();
    loadStats();
  }, [activeTab, loadData, loadStats]);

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
      const targetTab = transferData.statut === 'echographie' ? 'echo' : transferData.statut === 'planification_familiale' ? 'pf' : 'cpn';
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

  // Supprimer une entrée
  const handleDeleteClick = (entry) => {
    setDeleteConfirm({ isOpen: true, entry });
  };

  const handleDeleteConfirm = async () => {
    const entry = deleteConfirm.entry;
    if (!entry) return;

    try {
      let response;
      if (activeTab === 'pf') {
        response = await registrePfService.deleteRegistrePf(entry.id);
      } else {
        response = await apiService.deleteRegistreCpnEcho(entry.id);
      }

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
        case 'pf': return 'bg-pink-600 text-white';
        default: return 'bg-gray-600 text-white';
      }
    }
    return 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50';
  };

  // Obtenir le statut RDV pour PF
  const getRdvStatusBadge = (status) => {
    const statusConfig = {
      'en_retard': { bg: 'bg-red-100', text: 'text-red-800', label: 'En retard' },
      'aujourdhui': { bg: 'bg-orange-100', text: 'text-orange-800', label: "Aujourd'hui" },
      'bientot': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Bientôt' },
      'a_venir': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'À venir' },
      'non_planifie': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Non planifié' }
    };
    
    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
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
          <h1 className="text-3xl font-bold text-gray-900">Registre CPN / Echo / PF</h1>
          <p className="text-gray-600 mt-1">
            Gestion des registres de consultations prénatales, échographies et planification familiale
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

      {/* Onglets */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => handleTabChange('cpn')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${getTabColor('cpn')}`}
        >
          CPN
        </button>
        <button
          onClick={() => handleTabChange('echo')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${getTabColor('echo')}`}
        >
          Echo
        </button>
        <button
          onClick={() => handleTabChange('pf')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${getTabColor('pf')}`}
        >
          PF
        </button>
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
                {activeTab === 'cpn' && <Heart className="h-12 w-12" />}
                {activeTab === 'echo' && <Activity className="h-12 w-12" />}
                {activeTab === 'pf' && <Users className="h-12 w-12" />}
              </div>
              <p className="text-gray-600">Aucun enregistrement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {activeTab === 'cpn' && (
                      <>
                        <TableHead>Date</TableHead>
                        <TableHead>Nom</TableHead>
                        <TableHead>Prénom</TableHead>
                        <TableHead>Âge</TableHead>
                        <TableHead>Tél</TableHead>
                        <TableHead>RDV CPN</TableHead>
                        <TableHead>DDR</TableHead>
                        <TableHead>DPA</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </>
                    )}
                    {activeTab === 'echo' && (
                      <>
                        <TableHead>Date</TableHead>
                        <TableHead>Nom</TableHead>
                        <TableHead>Prénom</TableHead>
                        <TableHead>Âge</TableHead>
                        <TableHead>Tél</TableHead>
                        <TableHead>RDV Echo</TableHead>
                        <TableHead>DPA Echo</TableHead>
                        <TableHead>G P A</TableHead>
                        <TableHead>SA</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </>
                    )}
                    {activeTab === 'pf' && (
                      <>
                        <TableHead>Date</TableHead>
                        <TableHead>Nom & Prénom</TableHead>
                        <TableHead>Âge</TableHead>
                        <TableHead>ADD / Tel / Prof</TableHead>
                        <TableHead>Produit / DDR</TableHead>
                        <TableHead>DDR %</TableHead>
                        <TableHead>RDV</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Équipe de garde</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.id}>
                      {activeTab === 'cpn' && (
                        <>
                          <TableCell>{formatDateCell(item.date_registre)}</TableCell>
                          <TableCell className="font-medium">{item.nom}</TableCell>
                          <TableCell>{item.prenom}</TableCell>
                          <TableCell>{item.age || '-'}</TableCell>
                          <TableCell>{item.telephone || '-'}</TableCell>
                          <TableCell>{formatDateCell(item.rdv_cpn)}</TableCell>
                          <TableCell>{formatDateCell(item.ddr)}</TableCell>
                          <TableCell>{formatDateCell(item.dpa)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditEntry(item)}
                                className="flex items-center gap-1"
                              >
                                <Edit className="h-3 w-3" />
                                Modifier
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteClick(item)}
                                className="flex items-center gap-1 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                                Supprimer
                              </Button>
                            </div>
                          </TableCell>
                        </>
                      )}
                      {activeTab === 'echo' && (
                        <>
                          <TableCell>{formatDateCell(item.date_registre)}</TableCell>
                          <TableCell className="font-medium">{item.nom}</TableCell>
                          <TableCell>{item.prenom}</TableCell>
                          <TableCell>{item.age || '-'}</TableCell>
                          <TableCell>{item.telephone || '-'}</TableCell>
                          <TableCell>{formatDateCell(item.rdv_echo)}</TableCell>
                          <TableCell>{formatDateCell(item.dpa_echo)}</TableCell>
                          <TableCell>
                            {item.gestite || '-'} {item.parite || '-'} {item.avortement || '-'}
                          </TableCell>
                          <TableCell>{item.sa || '-'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditEntry(item)}
                                className="flex items-center gap-1"
                              >
                                <Edit className="h-3 w-3" />
                                Modifier
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteClick(item)}
                                className="flex items-center gap-1 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                                Supprimer
                              </Button>
                            </div>
                          </TableCell>
                        </>
                      )}
                      {activeTab === 'pf' && (
                        <>
                          <TableCell>{formatDateCell(item.date_registre)}</TableCell>
                          <TableCell className="font-medium">{item.nom_et_prenom}</TableCell>
                          <TableCell>{item.age || '-'}</TableCell>
                          <TableCell>{item.add_tel_prof || '-'}</TableCell>
                          <TableCell>{item.produit_ddr || '-'}</TableCell>
                          <TableCell>{item.ddr_pourcent || '-'}</TableCell>
                          <TableCell>{formatDateCell(item.rdv)}</TableCell>
                          <TableCell>{getRdvStatusBadge(item.rdv_status)}</TableCell>
                          <TableCell>{item.agent_sante || '-'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditEntry(item)}
                                className="flex items-center gap-1"
                              >
                                <Edit className="h-3 w-3" />
                                Modifier
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteClick(item)}
                                className="flex items-center gap-1 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                                Supprimer
                              </Button>
                            </div>
                          </TableCell>
                        </>
                      )}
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

      {/* Modals — une seule à la fois selon l'onglet actif */}
      {activeTab !== 'pf' && (
        <RegistreCpnEchoModal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); }}
          onSuccess={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); loadData(); }}
          editingEntry={editingEntry}
          defaultValues={defaultValues}
          defaultTab={defaultTab}
          mode={defaultTab}
        />
      )}
      {activeTab === 'pf' && (
        <RegistrePfModal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); }}
          onSuccess={handleModalSuccess}
          editingRegistre={editingEntry}
          defaultValues={defaultValues}
          currentPersonnel={personnel}
        />
      )}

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
