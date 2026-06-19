import { useState, useEffect } from 'react';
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
  FileText, 
  Heart, 
  Activity, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  UserCheck, 
  CalendarDays, 
  CreditCard, 
  Clipboard, 
  Pill,
  Phone,
  MapPin,
  Briefcase,
  Users,
  Thermometer,
  Target,
  Shield,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectOption, SelectGroup } from '../components/ui/Select.jsx';
import { Modal, ModalBody, ModalFooter, ModalHeader, ConfirmModal, AlertModal } from '../components/ui/Modal.jsx';
import { Label } from '../components/ui/Label.jsx';
import { useAuth } from '../contexts/AuthContext';
import { getPaymentStatusLabel, getPaymentStatusColor, getTypeConsultationLabel } from '../lib/statusUtils';
import { usePermissions } from '../hooks/usePermissions.jsx';
import apiService from '../services/apiService';
import { toast } from 'sonner';
import { formatCurrency, formatDate, formatTime } from '../lib/utils';

export default function ConsultationsPage() {
  const { user } = useAuth();
  const { canAccessConsultations, canCreateConsultations, canEditConsultations, canDeleteConsultations } = usePermissions();
  
  // États
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  
  // États pour les modaux
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  
  // Formulaire
  const [formData, setFormData] = useState({
    patient_id: '',
    date_consultation: '',
    heure_consultation: '',
    motif: '',
    type_consultation: 'generale',
    symptomes: '',
    diagnostic: '',
    traitement: '',
    observations: '',
    montant: '',
    statut_paiement: 'non_paye',
    medecin_id: user?.id || ''
  });

  // Charger les consultations
  useEffect(() => {
    fetchConsultations();
    fetchPatients();
  }, []);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const response = await apiService.getConsultations();
      if (response.success) {
        setConsultations(response.data);
      } else {
        setError('Erreur lors du chargement des consultations');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Consultations fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await apiService.getPatients();
      if (response.success) {
        setPatients(response.data);
      }
    } catch (err) {
      console.error('Patients fetch error:', err);
    }
  };

  // Filtrer les consultations
  const filteredConsultations = consultations.filter(consultation => {
    const matchesSearch = consultation.patient?.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         consultation.motif?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || consultation.statut === filterStatus;
    const matchesDate = !filterDate || consultation.date_consultation === filterDate;
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Gérer le formulaire
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      date_consultation: '',
      heure_consultation: '',
      motif: '',
      type_consultation: 'generale',
      symptomes: '',
      diagnostic: '',
      traitement: '',
      observations: '',
      montant: '',
      statut_paiement: 'non_paye',
      medecin_id: user?.id || ''
    });
  };

  // Créer une consultation
  const handleCreateConsultation = async (e) => {
    e.preventDefault();
    
    try {
      const response = await apiService.createConsultation(formData);
      if (response.success) {
        toast.success('Consultation créée avec succès');
        setShowCreateModal(false);
        resetForm();
        fetchConsultations();
      } else {
        toast.error(response.message || 'Erreur lors de la création');
      }
    } catch (err) {
      toast.error('Erreur de connexion au serveur');
      console.error('Create consultation error:', err);
    }
  };

  // Mettre à jour une consultation
  const handleUpdateConsultation = async (e) => {
    e.preventDefault();
    
    try {
      const response = await apiService.updateConsultation(selectedConsultation.id, formData);
      if (response.success) {
        toast.success('Consultation mise à jour avec succès');
        setShowEditModal(false);
        resetForm();
        setSelectedConsultation(null);
        fetchConsultations();
      } else {
        toast.error(response.message || 'Erreur lors de la mise à jour');
      }
    } catch (err) {
      toast.error('Erreur de connexion au serveur');
      console.error('Update consultation error:', err);
    }
  };

  // Supprimer une consultation
  const handleDeleteConsultation = async () => {
    try {
      const response = await apiService.deleteConsultation(selectedConsultation.id);
      if (response.success) {
        toast.success('Consultation supprimée avec succès');
        setShowDeleteModal(false);
        setSelectedConsultation(null);
        fetchConsultations();
      } else {
        toast.error(response.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      toast.error('Erreur de connexion au serveur');
      console.error('Delete consultation error:', err);
    }
  };

  // Ouvrir le modal d'édition
  const openEditModal = (consultation) => {
    setSelectedConsultation(consultation);
    setFormData({
      patient_id: consultation.patient_id,
      date_consultation: consultation.date_consultation,
      heure_consultation: consultation.heure_consultation,
      motif: consultation.motif,
      type_consultation: consultation.type_consultation,
      symptomes: consultation.symptomes || '',
      diagnostic: consultation.diagnostic || '',
      traitement: consultation.traitement || '',
      observations: consultation.observations || '',
      montant: consultation.montant || '',
      statut_paiement: consultation.statut_paiement || 'non_paye',
      medecin_id: consultation.medecin_id || user?.id || ''
    });
    setShowEditModal(true);
  };

  // Obtenir le statut de la consultation
  const getStatutBadge = (statut) => {
    const badges = {
      'en_attente': { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'En attente' },
      'en_cours': { color: 'bg-blue-100 text-blue-800', icon: Activity, label: 'En cours' },
      'terminee': { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Terminée' },
      'annulee': { color: 'bg-red-100 text-red-800', icon: XCircle, label: 'Annulée' }
    };
    return badges[statut] || badges.en_attente;
  };

  // Obtenir le type de consultation
  const getTypeLabel = (type) => {
    const types = {
      'generale': 'Générale',
      'specialisee': 'Spécialisée',
      'urgence': 'Urgence',
      'controle': 'Contrôle',
      'vaccination': 'Vaccination',
      'cpn': 'CPN'
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={fetchConsultations}>Réessayer</Button>
      </div>
    );
  }

  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterDate('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Consultations</h1>
          <p className="text-gray-600 mt-1">Gestion des consultations médicales</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchConsultations} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          {canCreateConsultations() && (
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle consultation
            </Button>
          )}
        </div>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par patient ou motif..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <SelectOption value="all">Tous les statuts</SelectOption>
                <SelectOption value="en_attente">En attente</SelectOption>
                <SelectOption value="en_cours">En cours</SelectOption>
                <SelectOption value="terminee">Terminée</SelectOption>
                <SelectOption value="annulee">Annulée</SelectOption>
              </Select>
            </div>
            <div className="w-full md:w-48">
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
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
          <CardTitle>Liste des consultations</CardTitle>
          <CardDescription>
            {filteredConsultations.length} consultation{filteredConsultations.length > 1 ? 's' : ''} trouvée{filteredConsultations.length > 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Médecin</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredConsultations.map((consultation) => {
                  const statutBadge = getStatutBadge(consultation.statut);
                  const StatutIcon = statutBadge.icon;
                  
                  return (
                    <TableRow key={consultation.id}>
                      <TableCell>{formatDate(consultation.date_consultation)}</TableCell>
                      <TableCell>{formatTime(consultation.heure_consultation)}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2 text-gray-400" />
                          {consultation.patient?.nom_complet || 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>{consultation.motif}</TableCell>
                      <TableCell>
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                          {getTypeConsultationLabel(consultation.type_consultation)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Stethoscope className="h-4 w-4 mr-2 text-gray-400" />
                          {consultation.medecin?.nom_complet || user?.nom_complet || 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`flex items-center px-2 py-1 rounded-full text-xs ${statutBadge.color}`}>
                          <StatutIcon className="h-3 w-3 mr-1" />
                          {statutBadge.label}
                        </div>
                      </TableCell>
                      <TableCell>
                        {consultation.montant ? formatCurrency(consultation.montant) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedConsultation(consultation);
                              setShowDetailsModal(true);
                            }}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          {canEditConsultations() && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditModal(consultation)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {canDeleteConsultations() && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedConsultation(consultation);
                                setShowDeleteModal(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal de création */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
        size="lg"
      >
        <ModalHeader>
          <h2 className="text-xl font-semibold">Nouvelle consultation</h2>
        </ModalHeader>
        <form onSubmit={handleCreateConsultation}>
          <ModalBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patient_id">Patient *</Label>
                <Select
                  id="patient_id"
                  name="patient_id"
                  value={formData.patient_id}
                  onChange={handleInputChange}
                  required
                >
                  <SelectOption value="">Sélectionner un patient</SelectOption>
                  {patients.map((patient) => (
                    <SelectOption key={patient.id} value={patient.id}>
                      {patient.nom_complet}
                    </SelectOption>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="date_consultation">Date *</Label>
                <Input
                  id="date_consultation"
                  name="date_consultation"
                  type="date"
                  value={formData.date_consultation}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="heure_consultation">Heure *</Label>
                <Input
                  id="heure_consultation"
                  name="heure_consultation"
                  type="time"
                  value={formData.heure_consultation}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="type_consultation">Type de consultation</Label>
                <Select
                  id="type_consultation"
                  name="type_consultation"
                  value={formData.type_consultation}
                  onChange={handleInputChange}
                >
                  <SelectOption value="generale">Générale</SelectOption>
                  <SelectOption value="specialisee">Spécialisée</SelectOption>
                  <SelectOption value="urgence">Urgence</SelectOption>
                  <SelectOption value="controle">Contrôle</SelectOption>
                  <SelectOption value="vaccination">Vaccination</SelectOption>
                  <SelectOption value="cpn">CPN</SelectOption>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="motif">Motif de consultation *</Label>
                <Input
                  id="motif"
                  name="motif"
                  value={formData.motif}
                  onChange={handleInputChange}
                  placeholder="Ex: Mal de tête, fièvre, contrôle..."
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="symptomes">Symptômes</Label>
                <textarea
                  id="symptomes"
                  name="symptomes"
                  value={formData.symptomes}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Décrire les symptômes..."
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="diagnostic">Diagnostic</Label>
                <textarea
                  id="diagnostic"
                  name="diagnostic"
                  value={formData.diagnostic}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Diagnostic préliminaire..."
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="traitement">Traitement prescrit</Label>
                <textarea
                  id="traitement"
                  name="traitement"
                  value={formData.traitement}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Traitement et médicaments prescrits..."
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="observations">Observations</Label>
                <textarea
                  id="observations"
                  name="observations"
                  value={formData.observations}
                  onChange={handleInputChange}
                  rows={2}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Observations supplémentaires..."
                />
              </div>
              <div>
                <Label htmlFor="montant">Montant (Ar)</Label>
                <Input
                  id="montant"
                  name="montant"
                  type="number"
                  value={formData.montant}
                  onChange={handleInputChange}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="statut_paiement">Statut de paiement</Label>
                <Select
                  id="statut_paiement"
                  name="statut_paiement"
                  value={formData.statut_paiement}
                  onChange={handleInputChange}
                >
                  <SelectOption value="non_paye">Non payé</SelectOption>
                  <SelectOption value="paye">Payé</SelectOption>
                  <SelectOption value="partiel">Partiel</SelectOption>
                </Select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowCreateModal(false);
                resetForm();
              }}
            >
              Annuler
            </Button>
            <Button type="submit">
              Créer la consultation
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* Modal d'édition */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          resetForm();
          setSelectedConsultation(null);
        }}
        size="lg"
      >
        <ModalHeader>
          <h2 className="text-xl font-semibold">Modifier la consultation</h2>
        </ModalHeader>
        <form onSubmit={handleUpdateConsultation}>
          <ModalBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patient_id">Patient *</Label>
                <Select
                  id="patient_id"
                  name="patient_id"
                  value={formData.patient_id}
                  onChange={handleInputChange}
                  required
                >
                  <SelectOption value="">Sélectionner un patient</SelectOption>
                  {patients.map((patient) => (
                    <SelectOption key={patient.id} value={patient.id}>
                      {patient.nom_complet}
                    </SelectOption>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="date_consultation">Date *</Label>
                <Input
                  id="date_consultation"
                  name="date_consultation"
                  type="date"
                  value={formData.date_consultation}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="heure_consultation">Heure *</Label>
                <Input
                  id="heure_consultation"
                  name="heure_consultation"
                  type="time"
                  value={formData.heure_consultation}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="type_consultation">Type de consultation</Label>
                <Select
                  id="type_consultation"
                  name="type_consultation"
                  value={formData.type_consultation}
                  onChange={handleInputChange}
                >
                  <SelectOption value="generale">Générale</SelectOption>
                  <SelectOption value="specialisee">Spécialisée</SelectOption>
                  <SelectOption value="urgence">Urgence</SelectOption>
                  <SelectOption value="controle">Contrôle</SelectOption>
                  <SelectOption value="vaccination">Vaccination</SelectOption>
                  <SelectOption value="cpn">CPN</SelectOption>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="motif">Motif de consultation *</Label>
                <Input
                  id="motif"
                  name="motif"
                  value={formData.motif}
                  onChange={handleInputChange}
                  placeholder="Ex: Mal de tête, fièvre, contrôle..."
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="symptomes">Symptômes</Label>
                <textarea
                  id="symptomes"
                  name="symptomes"
                  value={formData.symptomes}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Décrire les symptômes..."
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="diagnostic">Diagnostic</Label>
                <textarea
                  id="diagnostic"
                  name="diagnostic"
                  value={formData.diagnostic}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Diagnostic préliminaire..."
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="traitement">Traitement prescrit</Label>
                <textarea
                  id="traitement"
                  name="traitement"
                  value={formData.traitement}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Traitement et médicaments prescrits..."
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="observations">Observations</Label>
                <textarea
                  id="observations"
                  name="observations"
                  value={formData.observations}
                  onChange={handleInputChange}
                  rows={2}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Observations supplémentaires..."
                />
              </div>
              <div>
                <Label htmlFor="montant">Montant (Ar)</Label>
                <Input
                  id="montant"
                  name="montant"
                  type="number"
                  value={formData.montant}
                  onChange={handleInputChange}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="statut_paiement">Statut de paiement</Label>
                <Select
                  id="statut_paiement"
                  name="statut_paiement"
                  value={formData.statut_paiement}
                  onChange={handleInputChange}
                >
                  <SelectOption value="non_paye">Non payé</SelectOption>
                  <SelectOption value="paye">Payé</SelectOption>
                  <SelectOption value="partiel">Partiel</SelectOption>
                </Select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowEditModal(false);
                resetForm();
                setSelectedConsultation(null);
              }}
            >
              Annuler
            </Button>
            <Button type="submit">
              Mettre à jour
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* Modal de suppression */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedConsultation(null);
        }}
        onConfirm={handleDeleteConsultation}
        title="Supprimer la consultation"
        message={`Êtes-vous sûr de vouloir supprimer la consultation du patient ${selectedConsultation?.patient?.nom_complet || ''} ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* Modal de détails */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedConsultation(null);
        }}
        size="lg"
      >
        <ModalHeader>
          <h2 className="text-xl font-semibold">Détails de la consultation</h2>
        </ModalHeader>
        <ModalBody>
          {selectedConsultation && (
            <div className="space-y-6">
              {/* Informations principales */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Patient</h3>
                  <p className="text-lg font-semibold">{selectedConsultation.patient?.nom_complet || 'N/A'}</p>
                  {selectedConsultation.patient?.telephone && (
                    <p className="text-sm text-gray-600">
                      <Phone className="h-3 w-3 inline mr-1" />
                      {selectedConsultation.patient.telephone}
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Date et heure</h3>
                  <p className="text-lg font-semibold">
                    {formatDate(selectedConsultation.date_consultation)} à {formatTime(selectedConsultation.heure_consultation)}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Type de consultation</h3>
                  <p className="text-lg font-semibold">{getTypeConsultationLabel(selectedConsultation.type_consultation)}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Statut</h3>
                  <div className={`flex items-center px-2 py-1 rounded-full text-xs ${getStatutBadge(selectedConsultation.statut).color}`}>
                    {(() => {
                      const Icon = getStatutBadge(selectedConsultation.statut).icon;
                      return <Icon className="h-3 w-3 mr-1" />;
                    })()}
                    {getStatutBadge(selectedConsultation.statut).label}
                  </div>
                </div>
              </div>

              {/* Détails médicaux */}
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-3">Informations médicales</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Motif de consultation</h4>
                    <p className="text-gray-900">{selectedConsultation.motif}</p>
                  </div>
                  {selectedConsultation.symptomes && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Symptômes</h4>
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedConsultation.symptomes}</p>
                    </div>
                  )}
                  {selectedConsultation.diagnostic && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Diagnostic</h4>
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedConsultation.diagnostic}</p>
                    </div>
                  )}
                  {selectedConsultation.traitement && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Traitement prescrit</h4>
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedConsultation.traitement}</p>
                    </div>
                  )}
                  {selectedConsultation.observations && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Observations</h4>
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedConsultation.observations}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Informations financières */}
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-3">Informations financières</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Montant</h4>
                    <p className="text-lg font-semibold">
                      {selectedConsultation.montant ? formatCurrency(selectedConsultation.montant) : 'Non défini'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Statut de paiement</h4>
                    <p className="text-lg font-semibold capitalize">
                      {getPaymentStatusLabel(selectedConsultation.statut_paiement)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Médecin */}
              {selectedConsultation.medecin && (
                <div className="border-t pt-4">
                  <h3 className="text-lg font-semibold mb-3">Médecin traitant</h3>
                  <div className="flex items-center">
                    <Stethoscope className="h-5 w-5 text-gray-400 mr-2" />
                    <p className="text-gray-900">{selectedConsultation.medecin.nom_complet}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            onClick={() => {
              setShowDetailsModal(false);
              setSelectedConsultation(null);
            }}
          >
            Fermer
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
