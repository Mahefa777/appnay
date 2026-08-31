import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useDebounce } from '../hooks/useDebounce.js';
import { ConfirmModal } from '../components/ui/Modal.jsx';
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
  Eye,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import RegistrePfModal from '../components/RegistrePfModal.jsx';
import RegistrePfDetailsModal from '../components/RegistrePfDetailsModal.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import registrePfService from '../services/registrePfService.js';
import { formatDate } from '../lib/utils.js';

const RegistrePfPage = React.memo(function RegistrePfPage() {
  const { personnel } = usePersonnel();
  const { transferData, clearTransfer } = usePatientTransfer();
  const transferHandled = useRef(false);
  
  // États
  const [defaultValues, setDefaultValues] = useState(null);
  const [registres, setRegistres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [rdvStatus, setRdvStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRegistre, setEditingRegistre] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedRegistre, setSelectedRegistre] = useState(null);
  const [statistiques, setStatistiques] = useState(null);
  const [alertes, setAlertes] = useState(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState({ isOpen: false, registre: null });
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, dateDebut, dateFin, rdvStatus]);

  // Charger les données
  const fetchRegistres = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        per_page: 15,
        search: debouncedSearch,
        date_debut: dateDebut,
        date_fin: dateFin,
        rdv_status: rdvStatus,
      };
      
      const response = await registrePfService.getRegistrePf(params);
      if (response.success) {
        setRegistres(response.data.data);
        setTotalPages(response.data.last_page);
        setTotalItems(response.data.total);
      } else {
        setError('Erreur lors du chargement des données');
      }
    } catch (err) {
      console.error('Fetch registres error:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearch, dateDebut, dateFin, rdvStatus]);

  // Charger les statistiques
  const fetchStatistiques = useCallback(async () => {
    try {
      const response = await registrePfService.getStatistiques();
      if (response.success) {
        setStatistiques(response.data);
      }
    } catch (err) {
      console.error('Fetch statistiques error:', err);
    }
  }, []);

  // Charger les alertes
  const fetchAlertes = useCallback(async () => {
    try {
      const response = await registrePfService.getAlertes();
      if (response.success) {
        setAlertes(response.data);
      }
    } catch (err) {
      console.error('Fetch alertes error:', err);
    }
  }, []);

  // Effets — chargement parallèle
  useEffect(() => {
    Promise.all([fetchRegistres(), fetchStatistiques(), fetchAlertes()]);
  }, [fetchRegistres, fetchStatistiques, fetchAlertes]);

  // Détecter les données de transfert au montage
  useEffect(() => {
    if (!transferHandled.current && transferData?.statut === 'planification_familiale') {
      transferHandled.current = true;
      const p = transferData.patient || {};
      const tel = p.telephone || p.phone || '';
      const addr = p.adresse || p.address || '';
      const prof = p.profession || '';
      // Le champ PF combine adresse, téléphone et profession
      const addTelProf = [addr, tel, prof].filter(Boolean).join(' / ');
      setDefaultValues({
        nom_et_prenom: `${p.prenom || ''} ${p.nom || ''}`.trim(),
        age:           p.age || '',
        add_tel_prof:  addTelProf || tel,
        date_registre: new Date().toISOString().split('T')[0],
        // Agent de santé issu de l'équipe de garde de la consultation
        agent_sante:   transferData.agent_sante || transferData.equipe_garde || '',
        // Date du prochain RDV saisie dans la consultation
        rdv:           transferData.rdv || transferData.prochain_rdv || transferData.follow_up_date || '',
      });
      setIsModalOpen(true);
      clearTransfer();
    }
  }, [transferData]);

  // Gestion du modal
  const handleAddRegistre = () => {
    setEditingRegistre(null);
    setIsModalOpen(true);
  };

  const handleEditRegistre = (registre) => {
    setEditingRegistre(registre);
    setIsModalOpen(true);
  };

  const handleViewDetails = (registre) => {
    setSelectedRegistre(registre);
    setDetailsModalOpen(true);
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingRegistre(null);
    Promise.all([fetchRegistres(), fetchStatistiques(), fetchAlertes()]);
  };

  // Suppression
  const handleDeleteClick = (registre) => {
    setDeleteConfirmModal({ isOpen: true, registre });
  };

  const handleDeleteConfirm = async () => {
    const registre = deleteConfirmModal.registre;
    if (!registre) return;
    try {
      await registrePfService.deleteRegistrePf(registre.id);
      setDeleteConfirmModal({ isOpen: false, registre: null });
      Promise.all([fetchRegistres(), fetchStatistiques(), fetchAlertes()]);
    } catch (err) {
      setError('Erreur lors de la suppression');
      setDeleteConfirmModal({ isOpen: false, registre: null });
    }
  };

  // Export CSV
  const handleExport = async () => {
    try {
      const params = {
        search: searchTerm,
        date_debut: dateDebut,
        date_fin: dateFin,
      };
      
      const response = await registrePfService.exportData(params);
      if (response.success) {
        const csvContent = registrePfService.formatDataForCSV(response.data);
        registrePfService.downloadCSV(csvContent, response.filename);
      }
    } catch (err) {
      setError('Erreur lors de l\'export des données');
    }
  };

  // Obtenir la couleur du statut RDV
  const getRdvStatusColor = (status) => {
    switch (status) {
      case 'en_retard': return 'bg-red-100 text-red-800';
      case 'aujourdhui': return 'bg-orange-100 text-orange-800';
      case 'bientot': return 'bg-yellow-100 text-yellow-800';
      case 'a_venir': return 'bg-blue-100 text-blue-800';
      case 'non_planifie': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Obtenir le libellé du statut RDV
  const getRdvStatusLabel = (status) => {
    switch (status) {
      case 'en_retard': return 'En retard';
      case 'aujourdhui': return "Aujourd'hui";
      case 'bientot': return 'Bientôt';
      case 'a_venir': return 'À venir';
      case 'non_planifie': return 'Non planifié';
      default: return 'Inconnu';
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setDateDebut('');
    setDateFin('');
    setRdvStatus('');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registre PF</h1>
          <p className="text-gray-600 mt-1">Planification Familiale - Centre Médical Salama</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={fetchRegistres} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <ExportButton
            data={registres.map(r => ({
              'Date Registre': formatDate(r.date_registre) || '',
              'Nom et Prénom': r.nom_et_prenom || '',
              'Âge': r.age ? `${r.age} ans` : '',
              'ADD / Tél / Prof': r.add_tel_prof || '',
              'Méthode / Produit': r.methode_pf || r.produit_ddr || '',
              'Produit / DDR': r.produit_ddr || '',
              'RDV': r.rdv ? formatDate(r.rdv) : '',
              'Statut RDV': getRdvStatusLabel(r.rdv_status),
              'Équipe de garde / Agent': r.agent_sante || r.equipe_garde || ''
            }))}
            fileName="registre-pf"
            title="Registre Planification Familiale"
            variant="outline"
          />
          <Button onClick={handleAddRegistre}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle entrée
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      {statistiques && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total entrées</p>
                <p className="stat-value">{statistiques.total}</p>
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}>
                <Calendar className="h-5 w-5" />
              </div>
            </div>
          </div>
          
          <div className="card stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">RDV aujourd'hui</p>
                <p className="stat-value" style={{ color: '#f97316' }}>{statistiques.rdv_aujourdhui}</p>
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#fed7aa', color: '#ea580c' }}>
                <Clock className="h-5 w-5" />
              </div>
            </div>
          </div>
          
          <div className="card stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">RDV à venir</p>
                <p className="stat-value" style={{ color: 'var(--primary)' }}>{statistiques.rdv_avenir}</p>
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-fixed)', color: 'var(--primary)' }}>
                <Calendar className="h-5 w-5" />
              </div>
            </div>
          </div>
          
          <div className="card stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">RDV en retard</p>
                <p className="stat-value" style={{ color: 'var(--destructive)' }}>{statistiques.rdv_en_retard}</p>
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--destructive)', color: 'var(--destructive-foreground)' }}>
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alertes */}
      {alertes && (alertes.rdv_aujourdhui?.length > 0 || alertes.rdv_en_retard?.length > 0) && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Alertes RDV
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alertes.rdv_aujourdhui?.length > 0 && (
                <div>
                  <p className="font-medium text-orange-800">RDV aujourd'hui ({alertes.rdv_aujourdhui.length}):</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {alertes.rdv_aujourdhui.map((item) => (
                      <Badge key={item.id} variant="outline" className="border-orange-300 text-orange-800">
                        {item.nom_et_prenom}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {alertes.rdv_en_retard?.length > 0 && (
                <div>
                  <p className="font-medium text-red-800">RDV en retard ({alertes.rdv_en_retard.length}):</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {alertes.rdv_en_retard.map((item) => (
                      <Badge key={item.id} variant="outline" className="border-red-300 text-red-800">
                        {item.nom_et_prenom}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle>Filtres et recherche</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Input
                placeholder="Rechercher par nom/prénom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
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
                  <SelectItem value="">Tous les statuts</SelectItem>
                  <SelectItem value="non_planifie">Non planifié</SelectItem>
                  <SelectItem value="aujourdhui">Aujourd'hui</SelectItem>
                  <SelectItem value="bientot">Bientôt</SelectItem>
                  <SelectItem value="a_venir">À venir</SelectItem>
                  <SelectItem value="en_retard">En retard</SelectItem>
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
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center p-8 text-red-500">
              <AlertCircle className="h-6 w-6 mr-2" />
              {error}
            </div>
          ) : registres.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-gray-500">
              <Calendar className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">Aucune entrée trouvée</p>
              <p className="text-sm mt-2">
                Commencez par ajouter une nouvelle entrée au registre
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                    <TableRow>
                      <TableHead>Date Registre</TableHead>
                      <TableHead>Nom et Prénom</TableHead>
                      <TableHead>Âge</TableHead>
                      <TableHead>ADD / Tel / Prof</TableHead>
                      <TableHead>Produit / DDR</TableHead>
                      <TableHead>RDV</TableHead>
                      <TableHead>Statut RDV</TableHead>
                      <TableHead>Équipe de garde</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                  {registres.map((registre) => (
                    <TableRow key={registre.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {formatDate(registre.date_registre)}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {registre.nom_et_prenom}
                      </TableCell>
                      <TableCell>{registre.age || '-'}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {registre.add_tel_prof || '-'}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {registre.produit_ddr || '-'}
                      </TableCell>
                      <TableCell>
                        {registre.rdv ? (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {formatDate(registre.rdv)}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={getRdvStatusColor(registre.rdv_status)}>
                          {getRdvStatusLabel(registre.rdv_status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {registre.agent_sante || registre.equipe_garde || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(registre)}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                            title="Voir les détails"
                          >
                            <Eye className="h-3 w-3" />
                            Détails
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditRegistre(registre)}
                            className="flex items-center gap-1"
                          >
                            <Edit className="h-3 w-3" />
                            Modifier
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(registre)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            Supprimer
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
          <div className="text-sm text-gray-700">
            Affichage de {((currentPage - 1) * 15) + 1} à {Math.min(currentPage * 15, totalItems)} sur {totalItems} entrées
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm text-gray-700">
              Page {currentPage} sur {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal */}
      <RegistrePfModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setDefaultValues(null); }}
        onSuccess={() => { setIsModalOpen(false); setDefaultValues(null); fetchRegistres(); }}
        editingRegistre={editingRegistre}
        defaultValues={defaultValues}
        currentPersonnel={personnel}
      />

      {/* Modal de détails du registre PF */}
      <RegistrePfDetailsModal
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedRegistre(null);
        }}
        registre={selectedRegistre}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirmModal.isOpen}
        onClose={() => setDeleteConfirmModal({ isOpen: false, registre: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'entrée"
        message={`Êtes-vous sûr de vouloir supprimer l'entrée de "${deleteConfirmModal.registre?.nom_et_prenom || ''}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
      />
    </div>
  );
});

export default RegistrePfPage;
