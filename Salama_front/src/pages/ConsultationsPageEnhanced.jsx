import { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Calendar, 
  Clock, 
  User, 
  Stethoscope,
  FileText,
  ChevronDown,
  ArrowUpDown,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../components/ui/DropdownMenu.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';
import api from '../services/api.js';

export default function ConsultationsPageEnhanced() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  // États pour les filtres
  const [filters, setFilters] = useState({
    patient_id: 'all',
    doctor_id: 'all',
    date_from: '',
    date_to: '',
    date: '',
    status: 'all',
    type: 'all'
  });

  // États pour le tri
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    date: new Date().toISOString().split('T')[0],
    heure: new Date().toTimeString().slice(0, 5),
    motif: '',
    diagnostic: '',
    traitement: '',
    type: 'general',
    status: 'completed'
  });

  // Charger les consultations
  useEffect(() => {
    fetchConsultations();
    fetchPatients();
    fetchDoctors();
  }, [filters, sortBy, sortOrder]);

  // Fonction pour récupérer les consultations avec filtres
  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      // Ajouter les filtres aux paramètres
      if (filters.patient_id !== 'all') params.append('patient_id', filters.patient_id);
      if (filters.doctor_id !== 'all') params.append('doctor_id', filters.doctor_id);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);
      if (filters.date) params.append('date', filters.date);
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.type !== 'all') params.append('type', filters.type);
      if (searchTerm) params.append('search', searchTerm);
      
      // Ajouter le tri
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);

      const { data } = await api.get(`/consultations?${params}`);
      if (data.success) {
        setConsultations(data.data.data || data.data);
      } else {
        toast.error('Erreur lors du chargement des consultations');
      }
    } catch (error) {
      console.error('Error fetching consultations:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Charger les patients
  const fetchPatients = async () => {
    try {
      const { data } = await api.get('/patients');
      if (data.success) {
        setPatients(data.data.data || data.data);
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  // Charger les médecins
  const fetchDoctors = async () => {
    try {
      const { data } = await api.get('/doctors');
      if (data.success) {
        setDoctors(data.data.data || data.data);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  // Recherche en temps réel
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchConsultations();
    }, 300); // Délai de 300ms pour éviter trop de requêtes

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      patient_id: 'all',
      doctor_id: 'all',
      date_from: '',
      date_to: '',
      date: '',
      status: 'all',
      type: 'all'
    });
  };

  // Gérer le changement de tri
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Soumettre le formulaire
  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.doctor_id || !formData.date) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    
    try {
      const { data } = await api.post('/consultations', formData);
      if (data.success) {
        toast.success('Consultation créée avec succès');
        fetchConsultations();
        setIsAddDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Error creating consultation:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      patient_id: '',
      doctor_id: '',
      date: new Date().toISOString().split('T')[0],
      heure: new Date().toTimeString().slice(0, 5),
      motif: '',
      diagnostic: '',
      traitement: '',
      type: 'general',
      status: 'completed'
    });
  };

  // Obtenir le badge de statut
  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { color: 'bg-blue-100 text-blue-700', icon: Calendar, label: 'Planifiée' },
      in_progress: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'En cours' },
      completed: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Terminée' },
      cancelled: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Annulée' }
    };
    
    const config = statusConfig[status] || statusConfig.completed;
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.color} hover:${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  // Obtenir le badge de type
  const getTypeBadge = (type) => {
    const typeConfig = {
      general: { color: 'bg-gray-100 text-gray-700', label: 'Générale' },
      emergency: { color: 'bg-red-100 text-red-700', label: 'Urgence' },
      follow_up: { color: 'bg-blue-100 text-blue-700', label: 'Suivi' },
      specialized: { color: 'bg-purple-100 text-purple-700', label: 'Spécialisée' }
    };
    
    const config = typeConfig[type] || typeConfig.general;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  // Voir les détails d'une consultation
  const viewConsultation = (consultation) => {
    setSelectedConsultation(consultation);
    setIsViewDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Chargement des consultations...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Consultations</h1>
          <p className="text-gray-500">Gérez les consultations médicales et leurs détails.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchConsultations} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700">
                <Plus className="mr-2 h-4 w-4" /> Nouvelle consultation
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nouvelle consultation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Patient *</label>
                  <select
                    value={formData.patient_id}
                    onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                  >
                    <option value="">Sélectionner un patient</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name || `${patient.first_name} ${patient.last_name}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Médecin *</label>
                  <select
                    value={formData.doctor_id}
                    onChange={(e) => setFormData({...formData, doctor_id: e.target.value})}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                  >
                    <option value="">Sélectionner un médecin</option>
                    {doctors.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>
                        Dr. {doctor.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Date *</label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Heure</label>
                  <Input
                    type="time"
                    value={formData.heure}
                    onChange={(e) => setFormData({...formData, heure: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                  >
                    <option value="general">Générale</option>
                    <option value="emergency">Urgence</option>
                    <option value="follow_up">Suivi</option>
                    <option value="specialized">Spécialisée</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Motif de consultation</label>
                <textarea
                  value={formData.motif}
                  onChange={(e) => setFormData({...formData, motif: e.target.value})}
                  placeholder="Motif de la consultation..."
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Diagnostic</label>
                <textarea
                  value={formData.diagnostic}
                  onChange={(e) => setFormData({...formData, diagnostic: e.target.value})}
                  placeholder="Diagnostic..."
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Traitement</label>
                <textarea
                  value={formData.traitement}
                  onChange={(e) => setFormData({...formData, traitement: e.target.value})}
                  placeholder="Traitement prescrit..."
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm mt-1"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Créer</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher une consultation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filtres
                    {(filters.patient_id !== 'all' || filters.doctor_id !== 'all' || filters.date_from || filters.date_to || filters.status !== 'all' || filters.type !== 'all') && (
                      <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Filtres avancés</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <label className="text-sm font-medium">Patient</label>
                      <select
                        value={filters.patient_id}
                        onChange={(e) => setFilters({...filters, patient_id: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les patients</option>
                        {patients.map(patient => (
                          <option key={patient.id} value={patient.id}>
                            {patient.name || `${patient.first_name} ${patient.last_name}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Médecin</label>
                      <select
                        value={filters.doctor_id}
                        onChange={(e) => setFilters({...filters, doctor_id: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les médecins</option>
                        {doctors.map(doctor => (
                          <option key={doctor.id} value={doctor.id}>
                            Dr. {doctor.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Type de consultation</label>
                      <select
                        value={filters.type}
                        onChange={(e) => setFilters({...filters, type: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les types</option>
                        <option value="general">Générale</option>
                        <option value="emergency">Urgence</option>
                        <option value="follow_up">Suivi</option>
                        <option value="specialized">Spécialisée</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Statut</label>
                      <select
                        value={filters.status}
                        onChange={(e) => setFilters({...filters, status: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les statuts</option>
                        <option value="scheduled">Planifiées</option>
                        <option value="in_progress">En cours</option>
                        <option value="completed">Terminées</option>
                        <option value="cancelled">Annulées</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Date exacte</label>
                      <Input
                        type="date"
                        value={filters.date}
                        onChange={(e) => setFilters({...filters, date: e.target.value})}
                        className="mt-1"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Date (début)</label>
                        <Input
                          type="date"
                          value={filters.date_from}
                          onChange={(e) => setFilters({...filters, date_from: e.target.value})}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Date (fin)</label>
                        <Input
                          type="date"
                          value={filters.date_to}
                          onChange={(e) => setFilters({...filters, date_to: e.target.value})}
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end pt-2">
                      <Button variant="outline" onClick={resetFilters}>Réinitialiser</Button>
                      <Button onClick={() => setIsFilterDialogOpen(false)}>Appliquer</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="text-sm text-gray-500">
              {consultations.length} consultation{consultations.length > 1 ? 's' : ''}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau des consultations */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Médecin</TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleSort('date')}
                    className="h-auto p-0 font-semibold"
                  >
                    Date
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {consultations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    <Stethoscope className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Aucune consultation trouvée</p>
                  </TableCell>
                </TableRow>
              ) : (
                consultations.map((consultation) => (
                  <TableRow key={consultation.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={consultation.patient?.avatar} />
                          <AvatarFallback>
                            {consultation.patient?.name?.[0] || consultation.patient?.nom?.[0] || 'P'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            {consultation.patient?.name || 
                             (consultation.patient?.nom && consultation.patient?.prenom ? 
                              `${consultation.patient.prenom} ${consultation.patient.nom}` :
                              consultation.nom && consultation.prenom ? 
                              `${consultation.prenom} ${consultation.nom}` :
                              'Patient inconnu')}
                          </div>
                          {consultation.patient?.phone && (
                            <div className="text-sm text-gray-500">
                              {consultation.patient.phone}
                            </div>
                          )}
                          {consultation.telephone && !consultation.patient?.phone && (
                            <div className="text-sm text-gray-500">
                              {consultation.telephone}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={consultation.doctor?.avatar} />
                          <AvatarFallback>
                            {consultation.doctor?.name?.[0] || 'D'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            Dr. {consultation.doctor?.name}
                          </div>
                          {consultation.doctor?.specialty && (
                            <div className="text-sm text-gray-500">
                              {consultation.doctor.specialty}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          {new Date(consultation.date).toLocaleDateString('fr-FR')}
                        </div>
                        {consultation.heure && (
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className="h-3 w-3 text-gray-400" />
                            {consultation.heure}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(consultation.type)}</TableCell>
                    <TableCell>{getStatusBadge(consultation.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => viewConsultation(consultation)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Voir les détails
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails de la consultation</DialogTitle>
          </DialogHeader>
          {selectedConsultation && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Patient</label>
                  <p className="font-medium">
                    {selectedConsultation.patient?.name || 
                     (selectedConsultation.patient?.nom && selectedConsultation.patient?.prenom ? 
                      `${selectedConsultation.patient.prenom} ${selectedConsultation.patient.nom}` :
                      selectedConsultation.nom && selectedConsultation.prenom ? 
                      `${selectedConsultation.prenom} ${selectedConsultation.nom}` :
                      'Patient inconnu')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Médecin</label>
                  <p className="font-medium">
                    Dr. {selectedConsultation.doctor?.name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Date</label>
                  <p className="font-medium">
                    {new Date(selectedConsultation.date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Heure</label>
                  <p className="font-medium">{selectedConsultation.heure}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Type</label>
                  <div className="mt-1">{getTypeBadge(selectedConsultation.type)}</div>
                </div>
              </div>

              {selectedConsultation.motif && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Motif</label>
                  <p className="mt-1 p-3 bg-gray-50 rounded-md text-sm">
                    {selectedConsultation.motif}
                  </p>
                </div>
              )}

              {selectedConsultation.diagnostic && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Diagnostic</label>
                  <p className="mt-1 p-3 bg-gray-50 rounded-md text-sm">
                    {selectedConsultation.diagnostic}
                  </p>
                </div>
              )}

              {selectedConsultation.traitement && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Traitement</label>
                  <p className="mt-1 p-3 bg-gray-50 rounded-md text-sm">
                    {selectedConsultation.traitement}
                  </p>
                </div>
              )}

              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
