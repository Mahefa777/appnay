import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  User, 
  Stethoscope, 
  Search, 
  Filter, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Phone,
  Briefcase,
  Users
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import SimpleConsultationModal from '../components/SimpleConsultationModal.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import apiService from '../services/apiService.js';
import { formatCurrency, formatDate, formatTime } from '../lib/utils.js';
import { getStatusLabel, getStatusColor, getPaymentStatusLabel, getPaymentStatusColor, getSexeLabel, CONSULTATION_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from '../lib/statusUtils.js';
import { useNavigate } from 'react-router-dom';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';

export default function ConsultationsPage() {
  const { user } = useAuth();
  
  // États locaux
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  
  // États locaux pour la modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [consultationToDelete, setConsultationToDelete] = useState(null);

// Dans le composant, ajouter :
  const navigate = useNavigate();
  const { setTransfer } = usePatientTransfer();

  // Optimisation: useCallback pour les actions
  const handleAddConsultation = useCallback(() => {
    setEditingConsultation(null);
    setIsModalOpen(true);
  }, []);

  const handleEditConsultation = useCallback((consultation) => {
    setEditingConsultation(consultation);
    setIsModalOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (consultationToDelete) {
      try {
        setLoading(true);
        const response = await apiService.deleteConsultation(consultationToDelete.id);
        if (response.success) {
          setDeleteConfirmOpen(false);
          setConsultationToDelete(null);
          fetchConsultations();
        }
      } catch (error) {
        console.error('Delete error:', error);
      } finally {
        setLoading(false);
      }
    }
  }, [consultationToDelete]);

  const handleModalSuccess = (responseData) => {
  setIsModalOpen(false);
  setEditingConsultation(null);

  const statut       = responseData?.statut  || 'consultation_generale';
  const patient      = responseData?.patient;
  const consultation = responseData?.data;

  const signesVitaux = {
    ta:          consultation?.tension     || '',
    tension:     consultation?.tension     || '',
    temperature: consultation?.temperature || '',
    spo2:        consultation?.spo2        || '',
    fc:          consultation?.fc          || '',
    poids:       consultation?.poids       || '',
    taille:      consultation?.taille      || '',
  };

  const redirections = {
    'hospitalise':             '/traitements',
    'traitement_continue':     '/traitements',
    'echographie':             '/registre-cpn-echo-pf',
    'consultation_prenatale':  '/registre-cpn-echo-pf',
    'analyses':                '/analyses',
    'planification_familiale': '/registre-pf',
  };

  const cible = redirections[statut];

  if (cible && patient) {
    setTransfer(statut, patient, signesVitaux, consultation?.id);
    navigate(cible);
  } else {
    loadData();
  }

  // Optimisation: useMemo pour les options de statut
  const statusOptions = useMemo(() => [
    { value: '', label: 'Tous les statuts' },
    { value: 'completed', label: 'Complétées' },
    { value: 'pending', label: 'En attente' },
    { value: 'cancelled', label: 'Annulées' }
  ], []);

  const paymentStatusOptions = useMemo(() => [
    { value: '', label: 'Tous les paiements' },
    { value: 'paye', label: 'Payées' },
    { value: 'pending', label: 'En attente' },
    { value: 'non_paye', label: 'Impayées' }
  ], []);

  // Optimisation: useCallback pour la recherche
  const handleSearch = useCallback((value) => {
    setSearchTerm(value);
  }, []);

  // Optimisation: useMemo pour les couleurs de statut
  const statusColor = useCallback((status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const paymentStatusColor = useCallback((status) => {
    switch (status) {
      case 'paye': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'non_paye': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  // Permissions simplifiées
  const canCreate = () => {
    return user?.role === 'admin' || user?.role === 'medecin' || user?.role === 'secretaire';
  };

  const canEdit = () => {
    return user?.role === 'admin' || user?.role === 'medecin';
  };

  const canDelete = () => {
    return user?.role === 'admin';
  };

  const canView = () => {
    return user?.role === 'admin' || user?.role === 'medecin' || user?.role === 'infirmier' || user?.role === 'secretaire';
  };

  // Charger les consultations
  useEffect(() => {
    if (canView()) {
      fetchConsultations();
      fetchPatients();
    }
  }, []);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const response = await apiService.getConsultations();
      if (response.success) {
        setConsultations(response.data || []);
      } else {
        setError('Erreur lors du chargement des consultations');
      }
    } catch (err) {
      console.error('Consultations fetch error:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await apiService.getPatients();
      if (response.success) {
        setPatients(Array.isArray(response.data) ? response.data : []);
      } else {
        setPatients([]);
      }
    } catch (err) {
      console.error('Patients fetch error:', err);
      setPatients([]);
    }
  };

  // Filtrer les consultations
  const filteredConsultations = consultations.filter(consultation => {
    const matchesSearch = consultation.patient?.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         consultation.motif?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      consultation.telephone?.includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || consultation.statut === filterStatus;
    const matchesDate = !filterDate || consultation.date_consultation === filterDate;
    return matchesSearch && matchesStatus && matchesDate;
  });

  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterDate('');
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Consultations</h1>
          <p className="text-gray-600">Gestion des consultations médicales</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchConsultations} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          {canCreate() && (
            <Button onClick={handleAddConsultation} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nouvelle consultation
            </Button>
          )}
        </div>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, prénom ou téléphone..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="completed">Complétées</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="cancelled">Annulées</SelectItem>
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

      {/* Liste des consultations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Liste des consultations ({filteredConsultations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">
              <AlertCircle className="h-12 w-12 mx-auto mb-4" />
              <p>Erreur: {error}</p>
            </div>
          ) : filteredConsultations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-4" />
              <p>Aucune consultation trouvée</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredConsultations.map((consultation) => (
                <div key={consultation.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          {consultation.patient?.nom && consultation.patient?.prenom ? 
                            `${consultation.patient.nom} ${consultation.patient.prenom}` : 
                            'Patient non renseigné'}
                        </h3>
                        <div className="flex gap-2">
                          <Badge className={getStatusColor(consultation.statut)}>
                            {getStatusLabel(consultation.statut)}
                          </Badge>
                          <Badge className={getPaymentStatusColor(consultation.statut_paiement)}>
                            {getPaymentStatusLabel(consultation.statut_paiement)}
                          </Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="h-4 w-4" />
                          {consultation.date_consultation} à {consultation.heure_consultation || '--:--'}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="h-4 w-4" />
                          {consultation.patient?.telephone || 'Non renseigné'}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Briefcase className="h-4 w-4" />
                          {consultation.patient?.profession || 'Non renseigné'}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users className="h-4 w-4" />
                          {consultation.patient?.age || '--'} ans, {getSexeLabel(consultation.patient?.sexe)}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Stethoscope className="h-4 w-4" />
                          {consultation.motif || 'Non spécifié'}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <DollarSign className="h-4 w-4" />
                          {consultation.montant ? `${consultation.montant} Ar` : 'Non défini'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {canEdit() && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditConsultation(consultation)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete() && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setConsultationToDelete(consultation);
                            setDeleteConfirmOpen(true);
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {consultation.observations && (
                    <div className="mb-2">
                      <p className="text-sm font-medium text-gray-700">Observations:</p>
                      <p className="text-sm text-gray-600">{consultation.observations}</p>
                    </div>
                  )}
                  
                  {consultation.diagnostic && (
                    <div className="mb-2">
                      <p className="text-sm font-medium text-gray-700">Diagnostic:</p>
                      <p className="text-sm text-gray-600">{consultation.diagnostic}</p>
                    </div>
                  )}
                  
                  {consultation.prescription && (
                    <div className="mb-2">
                      <p className="text-sm font-medium text-gray-700">Prescription:</p>
                      <p className="text-sm text-gray-600">{consultation.prescription}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de consultation */}
      <SimpleConsultationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
        editingConsultation={editingConsultation}
      />

      {/* Modal de confirmation de suppression */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer cette consultation ?
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setConsultationToDelete(null);
                }}
              >
                Annuler
              </Button>
              <Button
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700"
              >
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

      {/* Modal de consultation */}
      <SimpleConsultationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
        editingConsultation={editingConsultation}
      />

      {/* Modal de confirmation de suppression */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer cette consultation ?
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setConsultationToDelete(null);
                }}
              >
                Annuler
              </Button>
              <Button
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700"
              >
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
