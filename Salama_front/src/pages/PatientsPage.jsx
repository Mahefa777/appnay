import { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  UserPlus, 
  FileText, 
  History, 
  Activity,
  ChevronRight,
  ChevronLeft,
  Download,
  FileSpreadsheet,
  File as FilePdf,
  Calendar as CalendarIcon,
  Clock,
  Archive,
  Check,
  X,
  AlertTriangle,
  Users,
  TrendingUp,
  Heart,
  Phone,
  Mail,
  MapPin,
  Camera,
  Upload,
  Eye,
  Edit,
  Trash2,
  Bell,
  Shield,
  FileImage,
  Stethoscope,
  Pill,
  TestTube
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../components/ui/Dialog.jsx';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../components/ui/DropdownMenu.jsx';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/Popover.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { toast } from 'sonner';
import { apiService } from '../services/api.js';

export default function PatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isMedicalRecordOpen, setIsMedicalRecordOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterBloodType, setFilterBloodType] = useState('all');
  const [filterAgeRange, setFilterAgeRange] = useState('all');
  const [filterInsurance, setFilterInsurance] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  // Charger les patients depuis l'API avec fallback
  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.patients.getAll();
      // Gérer différents formats de réponse
      const data = response.data?.data || response.data || [];
      setPatients(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      console.error('Erreur lors du chargement des patients:', err);
      setError(err.message);
      setLoading(false);
      setPatients([]);
    }
  };
  
  const [formData, setFormData] = useState({
    medicalRecordNumber: '',
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'M',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    bloodType: '',
    allergies: '',
    medicalHistory: '',
    insurance: '',
    insuranceNumber: '',
    primaryDoctor: '',
    notes: '',
    photo: null
  });

  // Fonctions utilitaires
  const getAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Statistiques calculées
  const stats = useMemo(() => {
    const totalPatients = patients.length;
    const activePatients = patients.filter(p => p.status === 'active').length;
    const newThisMonth = patients.filter(p => {
      const createdDate = new Date(p.createdAt || Date.now());
      const thisMonth = new Date();
      return createdDate.getMonth() === thisMonth.getMonth() && 
             createdDate.getFullYear() === thisMonth.getFullYear();
    }).length;
    const withAllergies = patients.filter(p => {
      if (!p.allergies) return false;
      if (Array.isArray(p.allergies)) {
        return p.allergies.length > 0;
      }
      return p.allergies.trim() !== '';
    }).length;
    const pediatricPatients = patients.filter(p => {
      const age = getAge(p.dateOfBirth);
      return age !== 'N/A' && age < 18;
    }).length;
    const seniorPatients = patients.filter(p => {
      const age = getAge(p.dateOfBirth);
      return age !== 'N/A' && age >= 65;
    }).length;

    return {
      totalPatients,
      activePatients,
      newThisMonth,
      withAllergies,
      pediatricPatients,
      seniorPatients
    };
  }, [patients]);

  // Filtrage avancé
  const filteredPatients = useMemo(() => {
    return patients.filter(patient => {
      // Recherche textuelle
      const matchesSearch = (patient.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                           (patient.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                           (patient.phone || '').includes(searchTerm) ||
                           (patient.medicalRecordNumber || '').toLowerCase().includes(searchTerm.toLowerCase());

      // Filtre par statut
      if (filterStatus !== 'all') {
        if (filterStatus === 'active' && patient.status !== 'active') return false;
        if (filterStatus === 'inactive' && patient.status !== 'inactive') return false;
      }

      // Filtre par groupe sanguin
      if (filterBloodType !== 'all' && patient.bloodType !== filterBloodType) return false;

      // Filtre par tranche d'âge
      if (filterAgeRange !== 'all') {
        const age = getAge(patient.dateOfBirth);
        if (age === 'N/A') return false;
        
        switch (filterAgeRange) {
          case 'pediatric':
            if (age >= 18) return false;
            break;
          case 'adult':
            if (age < 18 || age >= 65) return false;
            break;
          case 'senior':
            if (age < 65) return false;
            break;
        }
      }

      // Filtre par assurance
      if (filterInsurance !== 'all') {
        if (filterInsurance === 'insured' && (!patient.insurance || (typeof patient.insurance === 'string' && patient.insurance.trim() === ''))) return false;
        if (filterInsurance === 'uninsured' && patient.insurance && (typeof patient.insurance === 'string' && patient.insurance.trim() !== '')) return false;
      }

      return matchesSearch;
    });
  }, [patients, searchTerm, filterStatus, filterBloodType, filterAgeRange, filterInsurance]);

  // Tri
  const sortedPatients = useMemo(() => {
    const sorted = [...filteredPatients].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'dateOfBirth':
          return new Date(a.dateOfBirth || '1900-01-01') - new Date(b.dateOfBirth || '1900-01-01');
        case 'createdAt':
          return new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
        case 'medicalRecordNumber':
          return (a.medicalRecordNumber || '').localeCompare(b.medicalRecordNumber || '');
        default:
          return 0;
      }
    });
    return sorted;
  }, [filteredPatients, sortBy]);

  const totalPages = Math.ceil(sortedPatients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPatients = sortedPatients.slice(startIndex, endIndex);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    const patientData = {
      ...formData,
      status: 'active',
    };

    try {
      if (editingPatient) {
        const response = await apiService.patients.update(editingPatient.id, patientData);
        setPatients(prev => prev.map(p => p.id === editingPatient.id ? response.data.data : p));
        toast.success('Patient mis à jour avec succès');
      } else {
        const response = await apiService.patients.create(patientData);
        setPatients(prev => [...prev, response.data.data]);
        toast.success('Patient ajouté avec succès');
      }

      resetForm();
      setIsAddDialogOpen(false);
      setEditingPatient(null);
    } catch (err) {
      console.error('Erreur lors de la sauvegarde du patient:', err);
      toast.error('Erreur lors de la sauvegarde du patient');
    }
  };

  const resetForm = () => {
    setFormData({
      medicalRecordNumber: '',
      name: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'M',
      address: '',
      emergencyContact: '',
      emergencyPhone: '',
      bloodType: '',
      allergies: '',
      medicalHistory: '',
      insurance: '',
      insuranceNumber: '',
      primaryDoctor: '',
      notes: '',
      photo: null
    });
  };

  const handleEdit = (patient) => {
    setFormData({
      ...patient,
      dateOfBirth: patient.dateOfBirth || '',
      gender: patient.gender || 'M'
    });
    setEditingPatient(patient);
    setIsAddDialogOpen(true);
  };

  const handleViewMedicalRecord = (patient) => {
    setSelectedPatient(patient);
    setIsMedicalRecordOpen(true);
  };

  const getStatusBadge = (status) => {
    return status === 'active' 
      ? <Badge className="bg-green-100 text-green-800">Actif</Badge>
      : <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>;
  };

  const getMedicalAlerts = (patient) => {
    const alerts = [];
    if (patient.allergies) {
      const hasAllergies = Array.isArray(patient.allergies) 
        ? patient.allergies.length > 0 
        : patient.allergies.trim() !== '';
      if (hasAllergies) {
        alerts.push({ type: 'allergy', message: 'Allergies connues', icon: AlertTriangle, color: 'text-red-600' });
      }
    }
    const age = getAge(patient.dateOfBirth);
    if (age !== 'N/A' && age >= 65) {
      alerts.push({ type: 'senior', message: 'Patient sénior', icon: Heart, color: 'text-orange-600' });
    }
    if (age !== 'N/A' && age < 18) {
      alerts.push({ type: 'pediatric', message: 'Patient pédiatrique', icon: Users, color: 'text-blue-600' });
    }
    return alerts;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header avec statistiques */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patients</h1>
          <p className="text-gray-500">Gestion complète des patients et dossiers médicaux.</p>
        </div>
        <div className="flex gap-2">
          <div>
            <ExportButton 
              data={filteredPatients.map(p => ({
                'N° Dossier': p.medicalRecordNumber || 'N/A',
                Nom: p.name,
                Email: p.email,
                Téléphone: p.phone,
                'Date de naissance': p.dateOfBirth || 'N/A',
                Âge: getAge(p.dateOfBirth),
                Genre: p.gender || 'N/A',
                'Groupe sanguin': p.bloodType || 'N/A',
                Assurance: p.insurance || 'Non',
              }))}
            />
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => {
                resetForm();
                setEditingPatient(null);
              }}>
                <UserPlus className="mr-2 h-4 w-4" /> Nouveau Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="overflow-y-auto" style={{ width: '90vw', height: '90vh', maxWidth: '90vw', maxHeight: '90vh' }}>
              <DialogHeader>
                <DialogTitle>{editingPatient ? 'Modifier' : 'Ajouter'} un Patient</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">Informations de base</TabsTrigger>
                    <TabsTrigger value="medical">Informations médicales</TabsTrigger>
                    <TabsTrigger value="contact">Contact & Assurance</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="basic" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="medicalRecordNumber">N° Dossier médical</Label>
                        <Input
                          id="medicalRecordNumber"
                          value={formData.medicalRecordNumber}
                          onChange={(e) => setFormData({...formData, medicalRecordNumber: e.target.value})}
                          placeholder="Auto-généré si vide"
                        />
                      </div>
                      <div>
                        <Label htmlFor="name">Nom complet *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="Nom et prénom"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="phone">Téléphone *</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          placeholder="+261 34 00 000 00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          placeholder="email@example.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="dateOfBirth">Date de naissance</Label>
                        <Input
                          id="dateOfBirth"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="gender">Genre</Label>
                        <select
                          id="gender"
                          value={formData.gender}
                          onChange={(e) => setFormData({...formData, gender: e.target.value})}
                          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                        >
                          <option value="M">Masculin</option>
                          <option value="F">Féminin</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="bloodType">Groupe sanguin</Label>
                        <select
                          id="bloodType"
                          value={formData.bloodType}
                          onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
                          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                        >
                          <option value="">Sélectionner</option>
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

                    <div>
                      <Label htmlFor="address">Adresse</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        placeholder="Adresse complète"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="medical" className="space-y-4">
                    <div>
                      <Label htmlFor="allergies">Allergies</Label>
                      <textarea
                        id="allergies"
                        className="w-full p-2 border rounded-lg text-sm"
                        rows="3"
                        value={formData.allergies}
                        onChange={(e) => setFormData({...formData, allergies: e.target.value})}
                        placeholder="Lister les allergies connues (séparer par des virgules)"
                      />
                    </div>

                    <div>
                      <Label htmlFor="medicalHistory">Antécédents médicaux</Label>
                      <textarea
                        id="medicalHistory"
                        className="w-full p-2 border rounded-lg text-sm"
                        rows="4"
                        value={formData.medicalHistory}
                        onChange={(e) => setFormData({...formData, medicalHistory: e.target.value})}
                        placeholder="Antécédents médicaux importants, maladies chroniques, chirurgies..."
                      />
                    </div>

                    <div>
                      <Label htmlFor="primaryDoctor">Médecin traitant</Label>
                      <select
                        id="primaryDoctor"
                        value={formData.primaryDoctor}
                        onChange={(e) => setFormData({...formData, primaryDoctor: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                      >
                        <option value="">Sélectionner un médecin</option>
                        {doctors?.map(doctor => (
                          <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="notes">Notes cliniques</Label>
                      <textarea
                        id="notes"
                        className="w-full p-2 border rounded-lg text-sm"
                        rows="3"
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        placeholder="Observations du personnel médical..."
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="contact" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="emergencyContact">Contact d'urgence</Label>
                        <Input
                          id="emergencyContact"
                          value={formData.emergencyContact}
                          onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                          placeholder="Nom du contact"
                        />
                      </div>
                      <div>
                        <Label htmlFor="emergencyPhone">Téléphone d'urgence</Label>
                        <Input
                          id="emergencyPhone"
                          value={formData.emergencyPhone}
                          onChange={(e) => setFormData({...formData, emergencyPhone: e.target.value})}
                          placeholder="+261 34 00 000 00"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="insurance">Assurance</Label>
                        <Input
                          id="insurance"
                          value={formData.insurance}
                          onChange={(e) => setFormData({...formData, insurance: e.target.value})}
                          placeholder="Nom de l'assurance"
                        />
                      </div>
                      <div>
                        <Label htmlFor="insuranceNumber">Numéro d'assurance</Label>
                        <Input
                          id="insuranceNumber"
                          value={formData.insuranceNumber}
                          onChange={(e) => setFormData({...formData, insuranceNumber: e.target.value})}
                          placeholder="Numéro de police"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 justify-end pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>
                    {editingPatient ? 'Mettre à jour' : 'Ajouter'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{stats.totalPatients}</div>
                <div className="text-sm text-gray-500">Total patients</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{stats.activePatients}</div>
                <div className="text-sm text-gray-500">Patients actifs</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-orange-600" />
              <div>
                <div className="text-2xl font-bold">{stats.newThisMonth}</div>
                <div className="text-sm text-gray-500">Nouveaux ce mois</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <div className="text-2xl font-bold">{stats.withAllergies}</div>
                <div className="text-sm text-gray-500">Avec allergies</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-pink-600" />
              <div>
                <div className="text-2xl font-bold">{stats.pediatricPatients}</div>
                <div className="text-sm text-gray-500">Pédiatrie</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{stats.seniorPatients}</div>
                <div className="text-sm text-gray-500">Patients sénior</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barre de recherche et filtres avancés */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher par nom, N° dossier, téléphone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filtres avancés
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Statut</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <Button
                      variant={filterStatus === 'all' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterStatus('all')}
                    >
                      Tous
                    </Button>
                    <Button
                      variant={filterStatus === 'active' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterStatus('active')}
                    >
                      Actifs
                    </Button>
                    <Button
                      variant={filterStatus === 'inactive' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterStatus('inactive')}
                    >
                      Inactifs
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Groupe sanguin</Label>
                  <select
                    value={filterBloodType}
                    onChange={(e) => setFilterBloodType(e.target.value)}
                    className="w-full h-8 px-2 rounded border text-sm mt-1"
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
                  <Label className="text-sm font-medium">Tranche d'âge</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <Button
                      variant={filterAgeRange === 'all' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterAgeRange('all')}
                    >
                      Tous
                    </Button>
                    <Button
                      variant={filterAgeRange === 'pediatric' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterAgeRange('pediatric')}
                    >
                      &lt;18 ans
                    </Button>
                    <Button
                      variant={filterAgeRange === 'adult' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterAgeRange('adult')}
                    >
                      18-64 ans
                    </Button>
                    <Button
                      variant={filterAgeRange === 'senior' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterAgeRange('senior')}
                    >
                      65+ ans
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Assurance</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <Button
                      variant={filterInsurance === 'all' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterInsurance('all')}
                    >
                      Tous
                    </Button>
                    <Button
                      variant={filterInsurance === 'insured' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterInsurance('insured')}
                    >
                      Assurés
                    </Button>
                    <Button
                      variant={filterInsurance === 'uninsured' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setFilterInsurance('uninsured')}
                    >
                      Non assurés
                    </Button>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="name">Trier par nom</option>
            <option value="dateOfBirth">Trier par âge</option>
            <option value="createdAt">Trier par date d'ajout</option>
            <option value="medicalRecordNumber">Trier par N° dossier</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            Tableau
          </Button>
          <Button
            variant={viewMode === 'cards' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('cards')}
          >
            Cartes
          </Button>
          <div className="text-sm text-gray-500">
            {filteredPatients.length} patient{filteredPatients.length > 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Affichage des patients */}
      {viewMode === 'table' ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Âge</TableHead>
                <TableHead>Groupe sanguin</TableHead>
                <TableHead>Médecin traitant</TableHead>
                <TableHead>Alertes</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentPatients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    {searchTerm || filterStatus !== 'all' || filterBloodType !== 'all' || filterAgeRange !== 'all' || filterInsurance !== 'all' 
                      ? 'Aucun patient trouvé pour les critères de recherche' 
                      : 'Aucun patient enregistré'}
                  </TableCell>
                </TableRow>
              ) : (
                currentPatients.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={patient.photo} />
                          <AvatarFallback>
                            {(patient.name || '').split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{patient.name}</div>
                          <div className="text-sm text-gray-500">
                            {patient.medicalRecordNumber && <span className="mr-2">#{patient.medicalRecordNumber}</span>}
                            {patient.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {patient.phone}
                        </div>
                        {patient.address && (
                          <div className="flex items-center gap-1 text-gray-500">
                            <MapPin className="h-3 w-3" />
                            {patient.address}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{getAge(patient.dateOfBirth)} ans</div>
                        {patient.dateOfBirth && (
                          <div className="text-gray-500">{patient.dateOfBirth}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {patient.bloodType || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {doctors?.find(d => d.id === patient.primaryDoctor)?.name || 'Non assigné'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {getMedicalAlerts(patient).map((alert, index) => (
                          <div key={index} className={`p-1 rounded-full ${alert.color}`}>
                            <alert.icon className="h-3 w-3" title={alert.message} />
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(patient.status || 'active')}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewMedicalRecord(patient)}>
                            <FileText className="mr-2 h-4 w-4" />
                            Dossier médical
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(patient)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Stethoscope className="mr-2 h-4 w-4" />
                            Nouvelle consultation
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Pill className="mr-2 h-4 w-4" />
                            Prescription
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <TestTube className="mr-2 h-4 w-4" />
                            Tests de laboratoire
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <FileImage className="mr-2 h-4 w-4" />
                            Documents
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Bell className="mr-2 h-4 w-4" />
                            Envoyer rappel
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {currentPatients.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterBloodType !== 'all' || filterAgeRange !== 'all' || filterInsurance !== 'all' 
                ? 'Aucun patient trouvé pour les critères de recherche' 
                : 'Aucun patient enregistré'}
            </div>
          ) : (
            currentPatients.map((patient) => (
              <Card key={patient.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={patient.photo} />
                        <AvatarFallback>
                          {(patient.name || '').split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">{patient.name}</CardTitle>
                        <div className="text-sm text-gray-500">
                          #{patient.medicalRecordNumber || 'N/A'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {getMedicalAlerts(patient).map((alert, index) => (
                        <div key={index} className={`p-1 rounded-full ${alert.color}`}>
                          <alert.icon className="h-3 w-3" title={alert.message} />
                        </div>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Âge:</span>
                      <span className="ml-1 font-medium">{getAge(patient.dateOfBirth)} ans</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Groupe:</span>
                      <span className="ml-1 font-medium">{patient.bloodType || 'N/A'}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Téléphone:</span>
                      <span className="ml-1 font-medium">{patient.phone}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Email:</span>
                      <span className="ml-1 font-medium text-xs">{patient.email || 'N/A'}</span>
                    </div>
                  </div>
                  
                  {patient.allergies && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-red-800 font-medium">⚠️ Allergies:</span>
                        <span className="ml-1 text-red-700">
                          {Array.isArray(patient.allergies) 
                            ? patient.allergies.join(', ') 
                            : patient.allergies}
                        </span>
                      </div>
                    )}
                  
                  <div className="flex justify-between items-center pt-2">
                    {getStatusBadge(patient.status || 'active')}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewMedicalRecord(patient)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Dossier médical
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(patient)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Modifier
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Affichage de {startIndex + 1} à {Math.min(endIndex, filteredPatients.length)} sur {filteredPatients.length} patients
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <Button
                  key={page}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className="w-8 h-8 p-0"
                >
                  {page}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Dialog Dossier Médical */}
      <Dialog open={isMedicalRecordOpen} onOpenChange={setIsMedicalRecordOpen}>
        <DialogContent className="overflow-y-auto" style={{ width: '90vw', height: '90vh', maxWidth: '90vw', maxHeight: '90vh' }}>
          <DialogHeader>
            <DialogTitle>Dossier Médical Complet</DialogTitle>
          </DialogHeader>
          {selectedPatient && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={selectedPatient.photo} />
                      <AvatarFallback className="text-lg">
                        {(selectedPatient.name || '').split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-semibold">{selectedPatient.name}</h3>
                      <p className="text-gray-500">N° Dossier: {selectedPatient.medicalRecordNumber || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div><span className="font-medium">Date de naissance:</span> {selectedPatient.dateOfBirth || 'N/A'}</div>
                    <div><span className="font-medium">Âge:</span> {getAge(selectedPatient.dateOfBirth)} ans</div>
                    <div><span className="font-medium">Genre:</span> {selectedPatient.gender === 'M' ? 'Masculin' : 'Féminin'}</div>
                    <div><span className="font-medium">Groupe sanguin:</span> {selectedPatient.bloodType || 'N/A'}</div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div><span className="font-medium">Téléphone:</span> {selectedPatient.phone}</div>
                    <div><span className="font-medium">Email:</span> {selectedPatient.email || 'N/A'}</div>
                    <div><span className="font-medium">Adresse:</span> {selectedPatient.address || 'N/A'}</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div><span className="font-medium">Contact d'urgence:</span> {selectedPatient.emergencyContact || 'N/A'}</div>
                    <div><span className="font-medium">Téléphone d'urgence:</span> {selectedPatient.emergencyPhone || 'N/A'}</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div><span className="font-medium">Assurance:</span> {selectedPatient.insurance || 'Non'}</div>
                    <div><span className="font-medium">N° Assurance:</span> {selectedPatient.insuranceNumber || 'N/A'}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 text-red-600">⚠️ Allergies</h4>
                  <p className="text-sm">
                    {selectedPatient.allergies 
                      ? (Array.isArray(selectedPatient.allergies) 
                          ? selectedPatient.allergies.join(', ') 
                          : selectedPatient.allergies)
                      : 'Aucune allergie connue'}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">📋 Antécédents médicaux</h4>
                  <p className="text-sm whitespace-pre-wrap">
                    {selectedPatient.medicalHistory 
                      ? (Array.isArray(selectedPatient.medicalHistory) 
                          ? selectedPatient.medicalHistory.join(', ') 
                          : selectedPatient.medicalHistory)
                      : 'Aucun antécédent'}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">📝 Notes cliniques</h4>
                <p className="text-sm whitespace-pre-wrap">{selectedPatient.notes || 'Aucune note'}</p>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button variant="outline" onClick={() => setIsMedicalRecordOpen(false)}>
                  Fermer
                </Button>
                <Button onClick={() => handleEdit(selectedPatient)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Modifier
                </Button>
                <Button className="bg-teal-600 hover:bg-teal-700">
                  <Stethoscope className="mr-2 h-4 w-4" />
                  Nouvelle consultation
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
