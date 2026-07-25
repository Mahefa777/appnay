import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  User, 
  Search, 
  Filter, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import SimpleConsultationModal from '../components/SimpleConsultationModal.jsx';
import ConsultationDetailsModal from '../components/ConsultationDetailsModal.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import { useSimpleConsultationsDebug } from '../hooks/useSimpleConsultationsDebug.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { formatCurrency, formatDate, formatTime } from '../lib/utils.js';
import { getStatusLabel, getStatusColor, getTypeConsultationLabel, getPaymentStatusLabel, getPaymentStatusColor, CONSULTATION_TYPE_OPTIONS, CONSULTATION_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from '../lib/statusUtils.js';

const ConsultationsPageDebug = React.memo(function ConsultationsPageDebug() {
  const { personnel } = usePersonnel();
  const navigate = useNavigate();
  const location = useLocation();
  const { setTransfer } = usePatientTransfer();
  
  // Hook pour la gestion des consultations
  const {
    consultations,
    loading,
    error,
    debugInfo,
    refetch,
    deleteConsultation,
    hasError,
    isEmpty,
    totalPages,
    total
  } = useSimpleConsultationsDebug();

  const [page, setPage] = useState(1);

  // Pré-remplir depuis location.state (ex: depuis RendezVousPage)
  useEffect(() => {
    if (location.state?.prefillPatient) {
      setPrefillPatient(location.state.prefillPatient);
      setEditingConsultation(null);
      setIsModalOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // États locaux pour la modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [prefillPatient, setPrefillPatient] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [consultationToDelete, setConsultationToDelete] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);

  // États pour les filtres en temps réel
  const [filters, setFilters] = useState({
    search: '',
    statut: '',
    statut_paiement: '',
    date_from: '',
    date_to: '',
    doctor_id: '',
    patient_id: ''
  });

  // États pour le tri
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fonctions
  const handleAddConsultation = useCallback(() => {
    setEditingConsultation(null);
    setIsModalOpen(true);
  }, []);

  const handleEditConsultation = useCallback((consultation) => {
    setEditingConsultation(consultation);
    setIsModalOpen(true);
  }, []);

  const handleDeleteConsultation = useCallback((consultation) => {
    setConsultationToDelete(consultation);
    setDeleteConfirmOpen(true);
  }, []);

  const handleViewDetails = useCallback((consultation) => {
    setSelectedConsultation(consultation);
    setDetailsModalOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!consultationToDelete) return;
    
    try {
      await deleteConsultation(consultationToDelete.id);
      setDeleteConfirmOpen(false);
      setConsultationToDelete(null);
    } catch (error) {
      // L'erreur est déjà gérée dans le hook
    }
  }, [consultationToDelete, deleteConsultation]);

  const handleConsultationSuccess = useCallback((responseData) => {
    // responseData contient : { data: consultation, statut, patient }
    setIsModalOpen(false);
    setEditingConsultation(null);

    const statut  = responseData?.statut  || 'consultation_generale';
    const patient = responseData?.patient || null;
    const consultation = responseData?.data || null;

    // Extraire les signes vitaux de la consultation
    const signesVitaux = {
      tension:     consultation?.tension     || '',
      temperature: consultation?.temperature || '',
      spo2:        consultation?.spo2        || '',
      fc:          consultation?.fc          || '',
      glycemie:    consultation?.glycemie    || '',
      poids:       consultation?.poids       || '',
      taille:      consultation?.taille      || '',
    };

    // Stocker les données de transfert
    if (statut !== 'consultation_generale' && patient) {
      const extraData = {
        // Agent de santé (équipe de garde de la consultation)
        equipe_garde: consultation?.equipe_garde || '',
        agent_sante:  consultation?.equipe_garde || '',
        // Prochain rendez-vous saisi dans la consultation
        prochain_rdv: consultation?.prochain_rdv || consultation?.rdv || consultation?.follow_up_date || '',
        rdv:          consultation?.prochain_rdv || consultation?.rdv || consultation?.follow_up_date || '',
      };
      setTransfer(statut, patient, signesVitaux, consultation?.id, extraData);
    }

    // Table de redirection selon le statut
    const redirections = {
      'consultation_generale':   null,                    // pas de redirection
      'hospitalise':             '/traitements',
      'traitement_continue':     '/traitements',
      'echographie':             '/registre-cpn-echo-pf',
      'consultation_prenatale':  '/registre-cpn-echo-pf',
      'analyses':                '/analyses',
      'planification_familiale': '/registre-pf',
    };

    const cible = redirections[statut];
    if (cible) {
      navigate(cible);
    } else {
      refetch(); // consultation_generale : juste recharger la liste
    }
  }, [navigate, setTransfer, refetch]);

  // Debounce filters (300ms) and reset page when they change
  const debouncedFilters = useDebounce(filters, 300);

  // Recharger les données quand les filtres, le tri ou la page changent
  useEffect(() => {
    refetch({ ...debouncedFilters, page, sort_by: sortBy, sort_order: sortOrder });
  }, [debouncedFilters, page, sortBy, sortOrder, refetch]);

  // Gestionnaires d'événements pour les filtres
  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPage(1);
  }, []);

  const handleSort = useCallback((field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  }, [sortBy, sortOrder]);

  // Réinitialiser tous les filtres
  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      statut: '',
      statut_paiement: '',
      date_from: '',
      date_to: '',
      doctor_id: '',
      patient_id: ''
    });
  }, []);

  const formatPhoneMG = (phone) => {
    if (!phone) return 'N/A';

    const clean = phone.toString().replace(/\D/g, '');

    return clean.replace(/(\d{3})(\d{2})(\d{3})(\d{2})/, '$1 $2 $3 $4');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Consultations</h1>
          <p className="text-gray-600 mt-1">Gestion des consultations médicales</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <ExportButton
            fileName="Consultations"
            title="Liste des consultations"
            data={consultations.map(c => ({
              'Date': new Date(c.consultation_date || c.date || c.created_at).toLocaleDateString('fr-FR'),
              'Heure': (c.consultation_time || c.heure || '').substring(0, 5) || 'N/A',
              'Patient': c.patient ? `${c.patient.nom || ''} ${c.patient.prenom || ''}`.trim() : `${c.nom || ''} ${c.prenom || ''}`.trim(),
              'Motif': c.reason || c.motif || 'Non spécifié',
              'Statut': getStatusLabel(c.statut) || 'N/A',
              'Montant': c.consultation_fee || c.montant || '0',
              'Paiement': getPaymentStatusLabel(c.payment_status || c.statut_paiement) || 'En attente',
              'Médecin/Personnel': c.personnel ? `${c.personnel.nom || ''} ${c.personnel.prenom || ''}`.trim() : (c.doctor ? `${c.doctor.nom || ''} ${c.doctor.prenom || ''}`.trim() : 'N/A')
            }))}
          />
          <Button
            variant="outline"
            onClick={() => refetch({ ...debouncedFilters, page })}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button
            onClick={handleAddConsultation}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Nouvelle consultation
          </Button>
{(filters.search || filters.statut || filters.statut_paiement || filters.date_from || filters.date_to) && (
          <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              <Filter className="h-3 w-3" />
              Filtres actifs
            </div>
          )}
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par patient, motif..."
                  className="pl-10"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>
            
            <Select value={filters.statut} onValueChange={(value) => handleFilterChange('statut', value)}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                {CONSULTATION_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.statut_paiement} onValueChange={(value) => handleFilterChange('statut_paiement', value)}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Paiement" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" className="w-full lg:w-auto" onClick={resetFilters}>
              Réinitialiser
            </Button>
          </div>
          
          {/* Filtres de date supplémentaires */}
          <div className="flex flex-col lg:flex-row gap-4 mt-4">
            <div>
              <label className="text-sm font-medium">Date début</label>
              <Input
                type="date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Date fin</label>
              <Input
                type="date"
                value={filters.date_to}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau des consultations */}
      <Card>
        <CardContent className="p-0">
          {hasError ? (
            <div className="flex items-center justify-center p-8 text-red-500">
              <AlertCircle className="h-6 w-6 mr-2" />
              {error}
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center p-8 text-gray-500">
              <Calendar className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">Aucune consultation trouvée</p>
              <p className="text-sm mt-2">
                Commencez par ajouter une nouvelle consultation
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('nom')}
                    >
                      Patient
                      {sortBy === 'nom' && (
                        <span className="ml-1">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('date')}
                    >
                      Date
                      {sortBy === 'date' && (
                        <span className="ml-1">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </TableHead>
                    
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('motif')}
                    >
                      Motif
                      {sortBy === 'motif' && (
                        <span className="ml-1">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </TableHead>
                    
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('statut_paiement')}
                    >
                      Paiement
                      {sortBy === 'statut_paiement' && (
                        <span className="ml-1">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {consultations.map((consultation, index) => (
                    <TableRow key={consultation.id || index} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-teal-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {consultation.nom && consultation.prenom 
                                ? `${consultation.prenom} ${consultation.nom}` 
                                : consultation.patient?.nom_complet || 
                                 consultation.patient_nom || 
                                 consultation.nom_patient || 
                                 'Patient inconnu'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatPhoneMG(consultation.telephone || consultation.patient?.telephone)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                            {formatDate(consultation.date || consultation.consultation_date)}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="max-w-xs truncate">
                          {getTypeConsultationLabel(consultation.type_consultation)}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge className={getPaymentStatusColor(consultation.statut_paiement)}>
                          {getPaymentStatusLabel(consultation.statut_paiement)}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(consultation)}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                            title="Voir les détails"
                          >
                            <Info className="h-3 w-3" />
                            Détails
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditConsultation(consultation)}
                            className="flex items-center gap-1"
                          >
                            <Edit className="h-3 w-3" />
                            Modifier
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteConsultation(consultation)}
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
      <div className="flex items-center justify-between px-4 py-3 bg-white border rounded-lg">
        <div className="text-sm text-gray-600">
          Page {page} sur {totalPages} ({total} résultats)
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Précédent
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || loading}
            className="flex items-center gap-1"
          >
            Suivant
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Modal */}
      <SimpleConsultationModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setPrefillPatient(null); }}
        onSuccess={handleConsultationSuccess}
        editingConsultation={editingConsultation}
        prefillPatient={prefillPatient}
      />

      {/* Modal de confirmation de suppression */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Confirmer la suppression</h3>
                <p className="text-gray-600 text-sm">
                  Voulez-vous vraiment supprimer cette consultation ?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmOpen(false)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                onClick={confirmDelete}
                loading={loading}
                className="bg-red-600 hover:bg-red-700"
              >
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de détails de consultation */}
      <ConsultationDetailsModal
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedConsultation(null);
        }}
        consultation={selectedConsultation}
      />
    </div>
  );
});

export default ConsultationsPageDebug;
