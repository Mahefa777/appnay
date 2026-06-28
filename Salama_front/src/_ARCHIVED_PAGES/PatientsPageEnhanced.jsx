import { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  User, 
  Calendar,
  Phone,
  Mail,
  MapPin,
  Heart,
  Activity,
  ChevronDown,
  ArrowUpDown,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Download,
  FileSpreadsheet,
  FileText,
  Stethoscope,
  Pill,
  TestTube,
  Users,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';
import api from '../services/api.js';

export default function PatientsPageEnhanced() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [isMedicalRecordOpen, setIsMedicalRecordOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'

  // États pour les filtres
  const [filters, setFilters] = useState({
    sexe: 'all',
    age_min: '',
    age_max: '',
    date_debut: '',
    date_fin: '',
    blood_type: 'all',
    actif: 'all',
    consultations_min: ''
  });

  // États pour le tri
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    nom: '',
    prenom: '',
    age: '',
    sexe: 'M',
    telephone: '',
    phone: '',
    email: '',
    adresse: '',
    address: '',
    profession: '',
    groupe_sanguin: '',
    blood_type: '',
    date_of_birth: '',
    created_by: ''
  });

  // Charger les patients
  useEffect(() => {
    fetchPatients();
  }, [filters, sortBy, sortOrder]);

  // Fonction pour récupérer les patients avec filtres
  const fetchPatients = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      // Ajouter les filtres aux paramètres
      if (filters.sexe !== 'all') params.append('sexe', filters.sexe);
      if (filters.age_min) params.append('age_min', filters.age_min);
      if (filters.age_max) params.append('age_max', filters.age_max);
      if (filters.date_debut) params.append('date_debut', filters.date_debut);
      if (filters.date_fin) params.append('date_fin', filters.date_fin);
      if (filters.blood_type !== 'all') params.append('blood_type', filters.blood_type);
      if (filters.actif !== 'all') params.append('actif', filters.actif === 'true');
      if (filters.consultations_min) params.append('consultations_min', filters.consultations_min);
      if (searchTerm) params.append('search', searchTerm);
      
      // Ajouter le tri
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);

      const { data } = await api.get(`/patients/search?${params}`);
      if (data.success) {
        setPatients(data.data.patients || data.data);
      } else {
        toast.error('Erreur lors du chargement des patients');
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Recherche en temps réel
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchPatients();
    }, 300); // Délai de 300ms pour éviter trop de requêtes

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      sexe: 'all',
      age_min: '',
      age_max: '',
      date_debut: '',
      date_fin: '',
      blood_type: 'all',
      actif: 'all',
      consultations_min: ''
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
    if (!formData.name && (!formData.nom || !formData.prenom)) {
      toast.error('Veuillez remplir le nom complet');
      return;
    }

    setSubmitting(true);
    
    try {
      // Combiner nom et prénom si utilisés
      const submitData = { ...formData };
      if (formData.nom && formData.prenom) {
        submitData.name = `${formData.prenom} ${formData.nom}`.trim();
      }
      
      const { data } = await api.post('/patients', submitData);
      if (data.success) {
        toast.success('Patient créé avec succès');
        fetchPatients();
        setIsAddDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Error creating patient:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setSubmitting(false);
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      name: '',
      nom: '',
      prenom: '',
      age: '',
      sexe: 'M',
      telephone: '',
      phone: '',
      email: '',
      adresse: '',
      address: '',
      profession: '',
      groupe_sanguin: '',
      blood_type: '',
      date_of_birth: '',
      created_by: ''
    });
  };

  // Exporter les données
  const exportData = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.date_debut) params.append('date_debut', filters.date_debut);
      if (filters.date_fin) params.append('date_fin', filters.date_fin);
      if (filters.actif !== 'all') params.append('actif', filters.actif === 'true');
      if (searchTerm) params.append('search', searchTerm);

      const { data } = await api.get(`/patients/export?${params}`);
      if (data.success) {
        // Créer et télécharger le fichier CSV
        const csvContent = [
          Object.keys(data.data[0]).join(','),
          ...data.data.map(row => Object.values(row).map(val => `"${val}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', data.filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Export réussi');
      } else {
        toast.error('Erreur lors de l\'export');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Erreur lors de l\'export');
    }
  };

  // Voir le dossier médical
  const viewMedicalRecord = async (patient) => {
    try {
      const { data } = await api.get(`/patients/${patient.id}/dossier-medical`);
      if (data.success) {
        setSelectedPatient(data.data);
        setIsMedicalRecordOpen(true);
      } else {
        toast.error('Erreur lors du chargement du dossier médical');
      }
    } catch (error) {
      console.error('Error fetching medical record:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Obtenir le badge de sexe
  const getSexBadge = (sexe) => {
    const config = {
      'M': { color: 'bg-blue-100 text-blue-700', label: 'Homme' },
      'F': { color: 'bg-pink-100 text-pink-700', label: 'Femme' },
      'male': { color: 'bg-blue-100 text-blue-700', label: 'Homme' },
      'female': { color: 'bg-pink-100 text-pink-700', label: 'Femme' }
    };
    
    const badgeConfig = config[sexe] || config['M'];
    return <Badge className={badgeConfig.color}>{badgeConfig.label}</Badge>;
  };

  // Obtenir le badge de groupe sanguin
  const getBloodTypeBadge = (bloodType) => {
    if (!bloodType) return null;
    
    const colors = {
      'A+': 'bg-red-100 text-red-700',
      'A-': 'bg-red-50 text-red-600',
      'B+': 'bg-blue-100 text-blue-700',
      'B-': 'bg-blue-50 text-blue-600',
      'AB+': 'bg-purple-100 text-purple-700',
      'AB-': 'bg-purple-50 text-purple-600',
      'O+': 'bg-green-100 text-green-700',
      'O-': 'bg-green-50 text-green-600'
    };
    
    const color = colors[bloodType] || 'bg-gray-100 text-gray-700';
    return <Badge className={color}>{bloodType}</Badge>;
  };

  // Vue tableau
  const TableView = () => (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>
                <Button 
                  variant="ghost" 
                  onClick={() => handleSort('age')}
                  className="h-auto p-0 font-semibold"
                >
                  Âge
                  <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Informations</TableHead>
              <TableHead>
                <Button 
                  variant="ghost" 
                  onClick={() => handleSort('created_at')}
                  className="h-auto p-0 font-semibold"
                >
                  Date création
                  <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Statistiques</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Aucun patient trouvé</p>
                </TableCell>
              </TableRow>
            ) : (
              patients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={patient.avatar} />
                        <AvatarFallback>
                          {(patient.name || patient.prenom || 'P')?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {patient.name || `${patient.prenom} ${patient.nom}`}
                        </div>
                        <div className="flex gap-2 mt-1">
                          {getSexBadge(patient.sexe)}
                          {getBloodTypeBadge(patient.groupe_sanguin || patient.blood_type)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {patient.telephone && (
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3 text-gray-400" />
                          {patient.telephone}
                        </div>
                      )}
                      {patient.email && (
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3 text-gray-400" />
                          {patient.email}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{patient.age || '--'}</div>
                    <div className="text-xs text-gray-500">ans</div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 max-w-xs">
                      {patient.profession && (
                        <div className="text-sm">
                          <span className="text-gray-500">Prof:</span> {patient.profession}
                        </div>
                      )}
                      {(patient.adresse || patient.address) && (
                        <div className="text-sm text-gray-600 truncate">
                          <MapPin className="h-3 w-3 inline mr-1" />
                          {patient.adresse || patient.address}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      {new Date(patient.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Stethoscope className="h-3 w-3 text-gray-400" />
                        <span className="font-medium">{patient.nb_consultations || 0}</span>
                        <span className="text-gray-500">consultations</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <TestTube className="h-3 w-3 text-gray-400" />
                        <span className="font-medium">{patient.nb_analyses || 0}</span>
                        <span className="text-gray-500">analyses</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => viewMedicalRecord(patient)}>
                          <FileText className="mr-2 h-4 w-4" />
                          Dossier médical
                        </DropdownMenuItem>
                        <DropdownMenuItem>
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
  );

  // Vue cartes
  const CardsView = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {patients.length === 0 ? (
        <Card className="col-span-full">
          <CardContent className="text-center py-8 text-gray-500">
            <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Aucun patient trouvé</p>
          </CardContent>
        </Card>
      ) : (
        patients.map((patient) => (
          <Card key={patient.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={patient.avatar} />
                    <AvatarFallback>
                      {(patient.name || patient.prenom || 'P')?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">
                      {patient.name || `${patient.prenom} ${patient.nom}`}
                    </div>
                    <div className="flex gap-2 mt-1">
                      {getSexBadge(patient.sexe)}
                      {getBloodTypeBadge(patient.groupe_sanguin || patient.blood_type)}
                    </div>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => viewMedicalRecord(patient)}>
                      <FileText className="mr-2 h-4 w-4" />
                      Dossier médical
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      Voir les détails
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-3 w-3 text-gray-400" />
                  {patient.telephone || 'Non spécifié'}
                </div>
                
                {patient.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-3 w-3 text-gray-400" />
                    {patient.email}
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-3 w-3 text-gray-400" />
                  {patient.age ? `${patient.age} ans` : 'Âge non spécifié'}
                </div>

                {patient.profession && (
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Profession:</span> {patient.profession}
                  </div>
                )}

                <div className="pt-2 border-t">
                  <div className="flex justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <Stethoscope className="h-3 w-3 text-gray-400" />
                      <span className="font-medium">{patient.nb_consultations || 0}</span>
                      <span className="text-gray-500">consultations</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TestTube className="h-3 w-3 text-gray-400" />
                      <span className="font-medium">{patient.nb_analyses || 0}</span>
                      <span className="text-gray-500">analyses</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Chargement des patients...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patients</h1>
          <p className="text-gray-500">Gérez les informations des patients et leurs dossiers médicaux.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchPatients}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button variant="outline" onClick={exportData}>
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700">
                <Plus className="mr-2 h-4 w-4" /> Nouveau patient
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nouveau patient</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Prénom *</label>
                    <Input
                      value={formData.prenom}
                      onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                      placeholder="Prénom"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Nom *</label>
                    <Input
                      value={formData.nom}
                      onChange={(e) => setFormData({...formData, nom: e.target.value})}
                      placeholder="Nom"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Âge</label>
                    <Input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      placeholder="Âge"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sexe</label>
                    <select
                      value={formData.sexe}
                      onChange={(e) => setFormData({...formData, sexe: e.target.value})}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                    >
                      <option value="M">Homme</option>
                      <option value="F">Femme</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Téléphone</label>
                    <Input
                      value={formData.telephone}
                      onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                      placeholder="+261 XX XXX XX"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="email@exemple.com"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Adresse</label>
                  <textarea
                    value={formData.adresse}
                    onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                    placeholder="Adresse complète"
                    className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Profession</label>
                    <Input
                      value={formData.profession}
                      onChange={(e) => setFormData({...formData, profession: e.target.value})}
                      placeholder="Profession"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Groupe sanguin</label>
                    <select
                      value={formData.groupe_sanguin}
                      onChange={(e) => setFormData({...formData, groupe_sanguin: e.target.value})}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                    >
                      <option value="">Non spécifié</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Création...
                      </span>
                    ) : 'Créer'}
                  </Button>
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
                  placeholder="Rechercher un patient..."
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
                    {(filters.sexe !== 'all' || filters.age_min || filters.age_max || filters.date_debut || filters.date_fin || filters.blood_type !== 'all' || filters.actif !== 'all' || filters.consultations_min) && (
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
                      <label className="text-sm font-medium">Sexe</label>
                      <select
                        value={filters.sexe}
                        onChange={(e) => setFilters({...filters, sexe: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous</option>
                        <option value="M">Hommes</option>
                        <option value="F">Femmes</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Âge</label>
                      <div className="grid grid-cols-2 gap-4 mt-1">
                        <div>
                          <Input
                            type="number"
                            value={filters.age_min}
                            onChange={(e) => setFilters({...filters, age_min: e.target.value})}
                            placeholder="Min"
                          />
                        </div>
                        <div>
                          <Input
                            type="number"
                            value={filters.age_max}
                            onChange={(e) => setFilters({...filters, age_max: e.target.value})}
                            placeholder="Max"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Groupe sanguin</label>
                      <select
                        value={filters.blood_type}
                        onChange={(e) => setFilters({...filters, blood_type: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Statut</label>
                      <select
                        value={filters.actif}
                        onChange={(e) => setFilters({...filters, actif: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous</option>
                        <option value="true">Actifs</option>
                        <option value="false">Inactifs</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Nombre minimum de consultations</label>
                      <Input
                        type="number"
                        value={filters.consultations_min}
                        onChange={(e) => setFilters({...filters, consultations_min: e.target.value})}
                        placeholder="Min consultations"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Période d'inscription</label>
                      <div className="grid grid-cols-2 gap-4 mt-1">
                        <div>
                          <Input
                            type="date"
                            value={filters.date_debut}
                            onChange={(e) => setFilters({...filters, date_debut: e.target.value})}
                            placeholder="Début"
                          />
                        </div>
                        <div>
                          <Input
                            type="date"
                            value={filters.date_fin}
                            onChange={(e) => setFilters({...filters, date_fin: e.target.value})}
                            placeholder="Fin"
                          />
                        </div>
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
            
            <div className="flex items-center gap-4">
              <Tabs value={viewMode} onValueChange={setViewMode}>
                <TabsList>
                  <TabsTrigger value="table">Tableau</TabsTrigger>
                  <TabsTrigger value="cards">Cartes</TabsTrigger>
                </TabsList>
              </Tabs>
              
              <div className="text-sm text-gray-500">
                {patients.length} patient{patients.length > 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Affichage des patients */}
      {viewMode === 'table' ? <TableView /> : <CardsView />}

      {/* Dialog pour le dossier médical */}
      <Dialog open={isMedicalRecordOpen} onOpenChange={setIsMedicalRecordOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Dossier médical</DialogTitle>
          </DialogHeader>
          {selectedPatient && (
            <div className="space-y-6 py-4">
              {/* Informations patient */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations patient</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Nom</label>
                      <p className="font-medium">{selectedPatient.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Âge</label>
                      <p className="font-medium">{selectedPatient.age} ans</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Sexe</label>
                      <div className="mt-1">{getSexBadge(selectedPatient.sexe)}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Groupe sanguin</label>
                      <div className="mt-1">
                        {getBloodTypeBadge(selectedPatient.groupe_sanguin)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Statistiques */}
              <Card>
                <CardHeader>
                  <CardTitle>Statistiques médicales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {selectedPatient.nb_consultations || 0}
                      </div>
                      <div className="text-sm text-gray-500">Consultations</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {selectedPatient.nb_analyses || 0}
                      </div>
                      <div className="text-sm text-gray-500">Analyses</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {selectedPatient.nb_traitements || 0}
                      </div>
                      <div className="text-sm text-gray-500">Traitements</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {selectedPatient.nb_echo_cpn || 0}
                      </div>
                      <div className="text-sm text-gray-500">Écho CPN</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dernière consultation */}
              {selectedPatient.last_consultation && (
                <Card>
                  <CardHeader>
                    <CardTitle>Dernière consultation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div>
                        <span className="font-medium">Date:</span>{' '}
                        {new Date(selectedPatient.last_consultation.date).toLocaleDateString('fr-FR')}
                      </div>
                      <div>
                        <span className="font-medium">Motif:</span>{' '}
                        {selectedPatient.last_consultation.motif || 'Non spécifié'}
                      </div>
                      {selectedPatient.last_consultation.diagnostic && (
                        <div>
                          <span className="font-medium">Diagnostic:</span>{' '}
                          {selectedPatient.last_consultation.diagnostic}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setIsMedicalRecordOpen(false)}>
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
