import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce.js';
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
  TestTube,
  RefreshCw
} from 'lucide-react';
import { formatDate } from '../lib/utils.js';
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
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import { getTypeConsultationLabel, getSexeLabel } from '../lib/statusUtils.js';
import { ExportButton } from '../components/ExportButton.jsx';
import { toast } from 'sonner';
import api, { apiService as apiLegacy } from '../services/api.js';
import apiService from '../services/apiService.js';

function getPageNumbers(current, total) {
  if (total <= 7) return Array.from({length: total}, (_, i) => i + 1);
  const pages = [];
  if (current <= 4) {
    for (let i = 1; i <= 5; i++) pages.push(i);
    pages.push('...', total);
  } else if (current >= total - 3) {
    pages.push(1, '...');
    for (let i = total - 4; i <= total; i++) pages.push(i);
  } else {
    pages.push(1, '...');
    for (let i = current - 1; i <= current + 1; i++) pages.push(i);
    pages.push('...', total);
  }
  return pages;
}

const PatientsPage = React.memo(function PatientsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { setTransfer } = usePatientTransfer();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isMedicalRecordOpen, setIsMedicalRecordOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isMedicalRecordLoading, setIsMedicalRecordLoading] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [togglingUrgence, setTogglingUrgence] = useState(false);
  const [isQueueDialogOpen, setIsQueueDialogOpen] = useState(false);
  const [patientForQueue, setPatientForQueue] = useState(null);
  const [queuePriority, setQueuePriority] = useState('normal');
  const [queueNotes, setQueueNotes] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterBloodType, setFilterBloodType] = useState('all');
  const [filterAgeRange, setFilterAgeRange] = useState('all');
  const [filterInsurance, setFilterInsurance] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Charger les patients depuis l'API avec pagination serveur
  useEffect(() => {
    loadPatients(currentPage);
  }, [currentPage, debouncedSearch, filterStatus, filterBloodType, filterAgeRange, filterInsurance]);

  // Charger la liste du personnel (médecins traitants) en parallèle
  useEffect(() => {
    apiLegacy.personnel.getAll()
      .then(response => {
        const data = response.data?.data || response.data || [];
        setDoctors((Array.isArray(data) ? data : []).map(p => ({
          id: p.id,
          name: p.nom_complet || `${p.prenom || ''} ${p.nom || ''}`.trim()
        })));
      })
      .catch(err => console.error('Erreur chargement personnel:', err));
  }, []);

  // Normaliser un patient de l'API (snake_case) vers le format attendu par le composant (camelCase)
  const normalizePatient = (p) => {
    const actifValue = typeof p.actif === 'boolean'
      ? p.actif
      : (p.actif === 1 || p.actif === '1' || p.actif === 'true');

    return {
      ...p,
      name: p.nom_complet || `${p.prenom || ''} ${p.nom || ''}`.trim(),
      medicalRecordNumber: p.numero_dossier || '',
      dateOfBirth: p.date_of_birth || '',
      bloodType: p.blood_type || '',
      gender: p.sexe || p.gender || '',
      primaryDoctor: p.personnel?.nom_complet || (p.personnel?.prenom ? `${p.personnel?.prenom} ${p.personnel?.nom}` : '') || '',
      address: p.address || '',
      phone: p.phone || '',
      profession: p.profession || '',
      poids: p.poids || '',
      taille: p.taille || '',
      tension: p.tension || '',
      temperature: p.temperature || '',
      spo2: p.spo2 || '',
      fc: p.fc || '',
      glycemie: p.glycemie || '',
      emergencyContact: p.emergency_contact || '',
      medicalHistory: p.medical_history || '',
      allergies: p.allergies || '',
      actif: actifValue,
      status: p.status ?? (actifValue === false ? 'inactive' : 'active'),
      statut: p.latest_traitement_patient?.[0]?.statut || null,
      insurance: p.insurance || '',
      insuranceNumber: p.insurance_number || p.insuranceNumber || '',
    };
  };

  const loadPatients = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getPatients({
        page,
        per_page: 12,
        search: debouncedSearch || undefined,
        actif: filterStatus !== 'all' ? filterStatus === 'active' : undefined,
        blood_type: filterBloodType !== 'all' ? filterBloodType : undefined,
        age_min: filterAgeRange === 'senior' ? 65 : filterAgeRange === 'adult' ? 18 : undefined,
        age_max: filterAgeRange === 'pediatric' ? 17 : filterAgeRange === 'adult' ? 64 : undefined,
        insurance: filterInsurance !== 'all' ? filterInsurance : undefined,
      });
      const payload = response.data || response;
      const patientsData = Array.isArray(payload) ? payload : (payload.patients || []);
      const pagination = payload.pagination || {};
      setPatients((Array.isArray(patientsData) ? patientsData : []).map(normalizePatient));
      setTotalPages(pagination.last_page || 1);
      setTotalItems(pagination.total || patientsData.length);
      setLoading(false);
    } catch (err) {
      console.error('Erreur lors du chargement des patients:', err);
      setError(err.message);
      setLoading(false);
      setPatients([]);
    }
  };
  
  const [personnelSearchQuery, setPersonnelSearchQuery] = useState('');
  const [personnelSuggestions, setPersonnelSuggestions] = useState([]);
  const [showPersonnelSuggestions, setShowPersonnelSuggestions] = useState(false);

  const [formData, setFormData] = useState({
    medicalRecordNumber: '',
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'M',
    address: '',
    profession: '',
    emergencyContact: '',
    bloodType: '',
    allergies: '',
    medicalHistory: '',
    poids: '',
    taille: '',
    tension: '',
    temperature: '',
    spo2: '',
    fc: '',
    glycemie: '',
    insurance: '',
    insuranceNumber: '',
    primaryDoctor: '',
    primaryDoctorNames: [],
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

  // Statistiques calculées sur les données de la page courante
  const stats = useMemo(() => {
    return {
      totalPatients: totalItems,
      activePatients: patients.filter(p => p.actif !== false).length,
      newThisMonth: patients.filter(p => {
        if (!p.created_at) return false;
        const d = new Date(p.created_at);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length,
      seniorPatients: patients.filter(p => { const age = getAge(p.dateOfBirth); return age !== 'N/A' && age >= 65; }).length,
    };
  }, [patients, totalItems]);

  // Les données sont déjà filtrées et paginées par le serveur
  const currentPatients = useMemo(() => {
    const sorted = [...patients];
    sorted.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'name') {
        comparison = (a.name || '').localeCompare(b.name || '', 'fr', { sensitivity: 'base' });
      } else if (sortBy === 'dateOfBirth') {
        const ageA = getAge(a.dateOfBirth);
        const ageB = getAge(b.dateOfBirth);
        comparison = typeof ageA === 'number' && typeof ageB === 'number' ? ageA - ageB : 0;
      } else if (sortBy === 'createdAt') {
        comparison = new Date(b.created_at || 0) - new Date(a.created_at || 0);
      } else if (sortBy === 'medicalRecordNumber') {
        comparison = (a.medicalRecordNumber || '').localeCompare(b.medicalRecordNumber || '', 'fr', { sensitivity: 'base' });
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    return sorted;
  }, [patients, sortBy, sortOrder]);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const newFieldErrors = {};
    if (!formData.name?.trim()) newFieldErrors.nom = 'Le nom complet est obligatoire';
    if (!formData.phone?.trim()) newFieldErrors.phone = 'Le téléphone est obligatoire';
    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    setFieldErrors({});

    // Vérifier la limite de patients avant de créer un nouveau patient
    if (!editingPatient && window.checkSubscriptionLimit) {
      const canCreatePatient = window.checkSubscriptionLimit('patients');
      if (!canCreatePatient) {
        return; // L'alerte est déjà affichée par la fonction
      }
    }

    setSubmitting(true);

    // Mapper les champs camelCase du formulaire vers snake_case pour l'API
    const nameParts = (formData.name || '').trim().split(/\s+/);
    const calculatedAge = formData.dateOfBirth ? new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear() : 0;
    
    // Valider la date de naissance
    let validDateOfBirth = null;
    if (formData.dateOfBirth) {
      const date = new Date(formData.dateOfBirth);
      const year = date.getFullYear();
      if (year >= 1900 && year <= new Date().getFullYear()) {
        validDateOfBirth = formData.dateOfBirth;
      } else {
        toast.error('Date de naissance invalide. Veuillez entrer une date entre 1900 et ' + new Date().getFullYear());
        setSubmitting(false);
        return;
      }
    }
    
    const apiData = {
      numero_dossier: editingPatient?.medicalRecordNumber || '', // Laisser vide pour auto-génération lors de la création
      nom: nameParts.length > 1 ? nameParts.slice(1).join(' ') : nameParts[0] || '',
      prenom: nameParts[0] || '',
      sexe: formData.gender === 'Homme' ? 'M' : formData.gender === 'Femme' ? 'F' : (formData.gender || 'M'),
      gender: formData.gender === 'Homme' ? 'M' : formData.gender === 'Femme' ? 'F' : (formData.gender || 'M'),
      age: calculatedAge >= 0 ? calculatedAge : 0,
      phone: formData.phone || '',
      email: formData.email || '',
      address: formData.address || '',
      profession: formData.profession || null,
      date_of_birth: validDateOfBirth,
      blood_type: formData.bloodType || null,
      allergies: formData.allergies || null,
      medical_history: formData.medicalHistory || null,
      emergency_contact: formData.emergencyContact || null,
      poids: formData.poids ? Number(formData.poids) : null,
      taille: formData.taille ? Number(formData.taille) : null,
      tension: formData.tension || null,
      temperature: formData.temperature ? Number(formData.temperature) : null,
      spo2: formData.spo2 ? Number(formData.spo2) : null,
      fc: formData.fc ? Number(formData.fc) : null,
      glycemie: formData.glycemie ? String(formData.glycemie) : null,
      personnel_id: formData.primaryDoctor || null,
    };

    try {
      let response;
      if (editingPatient) {
        response = await apiLegacy.patients.update(editingPatient.id, 
apiData);
      } else {
        response = await apiLegacy.patients.create(apiData);
      }

      const createdPatient = normalizePatient(response.data?.data || response.data);

      if (editingPatient) {
        setPatients(prev => prev.map(p => p.id === editingPatient.id ? createdPatient : p));
        toast.success('Patient mis à jour avec succès');
      } else {
        setPatients(prev => [...prev, createdPatient]);
        toast.success('Patient ajouté avec succès');
      }

      resetForm();
      setIsAddDialogOpen(false);
      setEditingPatient(null);
    } catch (err) {
      console.error('Erreur lors de la sauvegarde du patient:', err);
      if (err.response?.status === 422) {
        console.error('Validation errors:', err.response.data.errors);
        setFieldErrors(err.response.data.errors || {});
        toast.error('Erreur de validation');
      } else {
        toast.error('Erreur lors de la sauvegarde du patient');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFieldErrors({});
    setFormData({
      medicalRecordNumber: '',
      name: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'M',
      address: '',
      profession: '',
      emergencyContact: '',
      bloodType: '',
      allergies: '',
      medicalHistory: '',
      poids: '',
      taille: '',
      tension: '',
      temperature: '',
      spo2: '',
      fc: '',
      insurance: '',
      insuranceNumber: '',
      primaryDoctor: '',
      primaryDoctorNames: [],
      notes: '',
      photo: null
    });
  };

  const handlePersonnelSearch = useCallback(async (e) => {
    const query = e.target.value;
    setPersonnelSearchQuery(query);
    if (!query || query.trim().length < 1) {
      setPersonnelSuggestions([]);
      setShowPersonnelSuggestions(false);
      return;
    }
    try {
      const response = await api.get('/staff/search', { params: { q: query.trim() } });
      const data = response.data?.data || [];
      const mapped = data.map(p => ({
        id: p.id,
        name: p.name || `${p.first_name || ''} ${p.last_name || ''}`.trim(),
        role: p.role || p.specialization || ''
      }));
      setPersonnelSuggestions(mapped.filter(p => !formData.primaryDoctorNames?.includes(p.name)));
      setShowPersonnelSuggestions(true);
    } catch {
      setPersonnelSuggestions([]);
    }
  }, [formData.primaryDoctorNames]);

  const addPersonnel = useCallback((person) => {
    if (formData.primaryDoctorNames?.includes(person.name)) return;
    const newNames = [...(formData.primaryDoctorNames || []), person.name];
    setFormData(prev => ({ ...prev, primaryDoctorNames: newNames, primaryDoctor: person.id || '' }));
    setPersonnelSearchQuery('');
    setPersonnelSuggestions([]);
    setShowPersonnelSuggestions(false);
  }, [formData.primaryDoctorNames]);

  const handleEdit = (patient) => {
    setFieldErrors({});
    const existing = String(patient.primaryDoctor || '');
    const names = existing ? existing.split(',').map(s => s.trim()).filter(Boolean) : [];
    setFormData({
      ...patient,
      dateOfBirth: patient.dateOfBirth || '',
      gender: patient.gender || 'M',
      primaryDoctor: patient.personnel_id || '',
      primaryDoctorNames: names
    });
    setEditingPatient(patient);
    setIsAddDialogOpen(true);
  };

  const handleOpenQueueDialog = (patient) => {
    setPatientForQueue(patient);
    setQueuePriority('normal');
    setQueueNotes('');
    setIsQueueDialogOpen(true);
  };

  const submitToQueue = async () => {
    if (!patientForQueue) return;
    try {
      const res = await apiService.addPatientToQueue({
        patient_id: patientForQueue.id,
        priority: queuePriority,
        notes: queueNotes
      });
      if (res.success) {
        toast.success(`Patient ajouté à la file d'attente (Ticket: ${res.data.ticket_number})`);
        setIsQueueDialogOpen(false);
      } else {
        toast.error(res.message || 'Erreur lors de l\'ajout');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors de l\'ajout à la file d\'attente');
    }
  };

  const handleViewMedicalRecord = async (patient) => {
    setSelectedPatient(null);
    setIsMedicalRecordLoading(true);
    setIsMedicalRecordOpen(true);

    try {
      const response = await apiLegacy.patients.getById(patient.id);
      const payload = response?.data;
      const data = payload?.data || payload;
      setSelectedPatient(normalizePatient(data));
    } catch (err) {
      console.error('Erreur lors du chargement du dossier médical:', err);
      setSelectedPatient(normalizePatient(patient));
      toast.error('Impossible de charger le dossier complet, affichage du patient partiel');
    } finally {
      setIsMedicalRecordLoading(false);
    }
  };

  const handleDeleteClick = (patient) => {
    setPatientToDelete(patient);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!patientToDelete) return;
    try {
      await apiLegacy.patients.delete(patientToDelete.id);
      setPatients(prev => prev.filter(p => p.id !== patientToDelete.id));
      toast.success('Patient supprimé avec succès');
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
      toast.error('Erreur lors de la suppression du patient');
    } finally {
      setDeleteConfirmOpen(false);
      setPatientToDelete(null);
    }
  };

  const handleToggleUrgence = async () => {
    if (!selectedPatient) return;
    setTogglingUrgence(true);
    try {
      const res = await 
apiLegacy.patients.toggleUrgence(selectedPatient.id);
      setSelectedPatient(prev => ({ ...prev, urgence: res.data?.urgence ?? !prev.urgence }));
      setPatients(prev => prev.map(p => p.id === selectedPatient.id ? { ...p, urgence: res.data?.urgence ?? !p.urgence } : p));
      toast.success(res.message || 'Statut urgence mis à jour');
    } catch (err) {
      toast.error('Erreur lors du changement de statut urgence');
    } finally {
      setTogglingUrgence(false);
    }
  };

  const handleHospitaliser = () => {
    if (!selectedPatient) return;

    // Build a transfer-friendly patient object with both French keys and camelCase
    const patientForTransfer = {
      // French/database keys
      nom: selectedPatient.nom || selectedPatient.nom?.trim?.() || selectedPatient.name?.split?.(' ')?.slice?.(-1)?.[0] || '',
      prenom: selectedPatient.prenom || (selectedPatient.name || '').split(' ').slice(0, -1).join(' ') || selectedPatient.name || '',
      age: selectedPatient.age || selectedPatient.age || null,
      adresse: selectedPatient.address || selectedPatient.adresse || selectedPatient.address || '',
      profession: selectedPatient.profession || selectedPatient.profession || '',
      telephone: selectedPatient.phone || selectedPatient.telephone || selectedPatient.phone || '',
      // CamelCase variants (some modules expect these)
      name: selectedPatient.name || `${selectedPatient.prenom || ''} ${selectedPatient.nom || ''}`.trim(),
      dateOfBirth: selectedPatient.dateOfBirth || selectedPatient.date_of_birth || '',
      // Sexe / gender compatibility
      sexe: selectedPatient.sexe || selectedPatient.gender || '',
      gender: selectedPatient.gender || selectedPatient.sexe || '',
    };

    const signesVitaux = {
      // include both 'ta' and 'tension' keys for compatibility
      ta: selectedPatient.tension || selectedPatient.ta || '',
      tension: selectedPatient.tension || selectedPatient.ta || '',
      temperature: selectedPatient.temperature || selectedPatient.temperature || '',
      spo2: selectedPatient.spo2 || selectedPatient.spo2 || '',
      fc: selectedPatient.fc || selectedPatient.fc || '',
      glycemie: selectedPatient.glycemie || selectedPatient.glycemie || '',
      poids: selectedPatient.poids || selectedPatient.poids || '',
      taille: selectedPatient.taille || selectedPatient.taille || '',
    };

    // Transfer and navigate to the treatments page which will open modal pre-filled
    setTransfer('hospitalise', patientForTransfer, signesVitaux, null);
    setIsMedicalRecordOpen(false);
    navigate('/traitements');
  };

  const getStatusBadge = (status, urgence, statut) => {
    if (urgence) {
      return <Badge className="bg-red-100 text-red-800">Urgence</Badge>;
    }
    if (statut === 'hospitalisé' || statut === 'hospitalise') {
      return <Badge className="bg-blue-100 text-blue-800">Hospitalisé</Badge>;
    }
    const isActive = typeof status === 'boolean' ? status : status === 'active';
    return isActive 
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
          <Button
            variant="outline"
            onClick={loadPatients}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <div>
            <ExportButton 
              fileName={`patients_${new Date().toISOString().split('T')[0]}`}
              data={patients.map(p => ({
                'N° Dossier': p.medicalRecordNumber || 'N/A',
                Nom: p.name,
                Email: p.email || '',
                Téléphone: p.phone || '',
                'Date de naissance': p.dateOfBirth ? formatDate(p.dateOfBirth) : 'N/A',
                Âge: getAge(p.dateOfBirth),
                Genre: p.gender || 'N/A',
                'Groupe sanguin': p.bloodType || 'Pas encore obtenu',
                Assurance: p.insurance || 'Non',
              }))}
            />
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => {
                resetForm();
                setEditingPatient(null);
                const nom = user?.nom_complet || user?.name || '';
                if (nom) {
                  setFormData(prev => ({ ...prev, primaryDoctor: nom, primaryDoctorNames: [nom] }));
                }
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
                        {fieldErrors?.numero_dossier && <p className="text-red-500 text-sm">{fieldErrors.numero_dossier}</p>}
                      </div>
                      <div>
                        <Label htmlFor="name">Nom complet *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="Nom et prénom"
                          className={(fieldErrors?.nom || fieldErrors?.prenom) ? 'border-red-500' : ''}
                        />
                        {(fieldErrors?.nom || fieldErrors?.prenom) && <p className="text-red-500 text-sm">{fieldErrors.nom || fieldErrors.prenom}</p>}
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
                          className={fieldErrors?.phone ? 'border-red-500' : ''}
                        />
                        {fieldErrors?.phone && <p className="text-red-500 text-sm">{fieldErrors.phone}</p>}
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
                        {fieldErrors?.email && <p className="text-red-500 text-sm">{fieldErrors.email}</p>}
                      </div>
                      <div>
                        <Label htmlFor="dateOfBirth">Date de naissance</Label>
                        <Input
                          id="dateOfBirth"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                        />
                        {fieldErrors?.date_of_birth && <p className="text-red-500 text-sm">{fieldErrors.date_of_birth}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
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
                        {(fieldErrors?.sexe || fieldErrors?.gender) && <p className="text-red-500 text-sm">{fieldErrors.sexe || fieldErrors.gender}</p>}
                      </div>
                      <div>
                        <Label htmlFor="profession">Profession</Label>
                        <Input
                          id="profession"
                          value={formData.profession}
                          onChange={(e) => setFormData({...formData, profession: e.target.value})}
                          placeholder="Métier du patient"
                        />
                        {fieldErrors?.profession && <p className="text-red-500 text-sm">{fieldErrors.profession}</p>}
                      </div>
                      <div>
                        <Label htmlFor="bloodType">Groupe sanguin</Label>
                        <select
                          id="bloodType"
                          value={formData.bloodType}
                          onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
                          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                        >
                          <option value="">Pas encore obtenu</option>
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                        </select>
                        {fieldErrors?.blood_type && <p className="text-red-500 text-sm">{fieldErrors.blood_type}</p>}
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
                        {fieldErrors?.address && <p className="text-red-500 text-sm">{fieldErrors.address}</p>}
                    </div>
                  </TabsContent>

                  <TabsContent value="medical" className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Signes vitaux</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="tension">Tension artérielle</Label>
                          <Input
                            id="tension"
                            value={formData.tension}
                            onChange={(e) => setFormData({...formData, tension: e.target.value})}
                            placeholder="ex: 120/80"
                          />
                          {fieldErrors?.tension && <p className="text-red-500 text-sm">{fieldErrors.tension}</p>}
                        </div>
                        <div>
                          <Label htmlFor="temperature">Température (°C)</Label>
                          <Input
                            id="temperature"
                            type="number"
                            step="0.1"
                            value={formData.temperature}
                            onChange={(e) => setFormData({...formData, temperature: e.target.value})}
                            placeholder="36.5"
                          />
                          {fieldErrors?.temperature && <p className="text-red-500 text-sm">{fieldErrors.temperature}</p>}
                        </div>
                        <div>
                          <Label htmlFor="spo2">SpO₂ (%)</Label>
                          <Input
                            id="spo2"
                            type="number"
                            min="0"
                            max="100"
                            value={formData.spo2}
                            onChange={(e) => setFormData({...formData, spo2: e.target.value})}
                            placeholder="98"
                          />
                          {fieldErrors?.spo2 && <p className="text-red-500 text-sm">{fieldErrors.spo2}</p>}
                        </div>
                        <div>
                          <Label htmlFor="fc">FC (bpm)</Label>
                          <Input
                            id="fc"
                            type="number"
                            min="0"
                            max="300"
                            value={formData.fc}
                            onChange={(e) => setFormData({...formData, fc: e.target.value})}
                            placeholder="72"
                          />
                          {fieldErrors?.fc && <p className="text-red-500 text-sm">{fieldErrors.fc}</p>}
                        </div>
                        <div>
                          <Label htmlFor="glycemie">Glycémie (mg/dL)</Label>
                          <Input
                            id="glycemie"
                            type="number"
                            min="0"
                            max="800"
                            value={formData.glycemie}
                            onChange={(e) => setFormData({...formData, glycemie: e.target.value})}
                            placeholder="100"
                          />
                          {fieldErrors?.glycemie && <p className="text-red-500 text-sm">{fieldErrors.glycemie}</p>}
                        </div>
                        <div>
                          <Label htmlFor="poids">Poids (kg)</Label>
                          <Input
                            id="poids"
                            type="number"
                            step="0.1"
                            min="0"
                            max="500"
                            value={formData.poids}
                            onChange={(e) => setFormData({...formData, poids: e.target.value})}
                            placeholder="70.5"
                          />
                          {fieldErrors?.poids && <p className="text-red-500 text-sm">{fieldErrors.poids}</p>}
                        </div>
                        <div>
                          <Label htmlFor="taille">Taille (cm)</Label>
                          <Input
                            id="taille"
                            type="number"
                            step="0.1"
                            min="0"
                            max="300"
                            value={formData.taille}
                            onChange={(e) => setFormData({...formData, taille: e.target.value})}
                            placeholder="175"
                          />
                          {fieldErrors?.taille && <p className="text-red-500 text-sm">{fieldErrors.taille}</p>}
                        </div>
                      </div>
                    </div>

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
                        {fieldErrors?.allergies && <p className="text-red-500 text-sm">{fieldErrors.allergies}</p>}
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
                        {fieldErrors?.medical_history && <p className="text-red-500 text-sm">{fieldErrors.medical_history}</p>}
                    </div>

                    <div>
                      <Label htmlFor="primaryDoctor">Médecin traitant</Label>
                      <div className="relative" id="primaryDoctor">
                        <div className="flex flex-wrap items-center gap-1 p-1.5 min-h-[2.5rem] rounded-md border border-input bg-background text-sm">
                          {formData.primaryDoctorNames?.length > 0 && formData.primaryDoctorNames.map((name, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-teal-100 text-teal-800 rounded-full text-xs">
                              {name}
                              <button
                                type="button"
                                onClick={() => {
                                  const newNames = formData.primaryDoctorNames.filter((_, j) => j !== i);
                                  setFormData({...formData, primaryDoctorNames: newNames, primaryDoctor: newNames.join(', ')});
                                }}
                                className="hover:text-red-600"
                              >×</button>
                            </span>
                          ))}
                          <input
                            value={personnelSearchQuery}
                            onChange={handlePersonnelSearch}
                            onFocus={() => setShowPersonnelSuggestions(true)}
                            onBlur={() => setTimeout(() => setShowPersonnelSuggestions(false), 200)}
                            onKeyDown={(e) => {
                              if (e.key === 'Backspace' && !e.target.value && formData.primaryDoctorNames?.length > 0) {
                                const newNames = formData.primaryDoctorNames.slice(0, -1);
                                setFormData({...formData, primaryDoctorNames: newNames, primaryDoctor: newNames.join(', ')});
                              }
                              if (e.key === 'Enter' && personnelSearchQuery) {
                                const match = personnelSuggestions?.[0];
                                if (match) {
                                  addPersonnel(match);
                                }
                              }
                            }}
                            placeholder={formData.primaryDoctorNames?.length > 0 ? 'Ajouter un médecin...' : 'Rechercher un médecin...'}
                            className="flex-1 min-w-[120px] border-none outline-none bg-transparent p-1 text-sm"
                          />
                        </div>
                        {showPersonnelSuggestions && personnelSuggestions?.length > 0 && (
                          <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {personnelSuggestions.map((person) => (
                              <div
                                key={person.id}
                                onMouseDown={() => addPersonnel(person)}
                                className="px-3 py-2 cursor-pointer hover:bg-teal-50 border-b border-gray-100 last:border-b-0"
                              >
                                <div className="font-medium text-sm">{person.name}</div>
                                {person.role && <div className="text-xs text-gray-500">{person.role}</div>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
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
                    <div>
                        <Label htmlFor="emergencyContact">Contact d'urgence (nom et téléphone)</Label>
                        <Input
                          id="emergencyContact"
                          value={formData.emergencyContact}
                          onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                          placeholder="Nom et téléphone du contact"
                        />
                        {fieldErrors?.emergency_contact && <p className="text-red-500 text-sm">{fieldErrors.emergency_contact}</p>}
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 justify-end pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit} loading={submitting}>
                    {editingPatient ? 'Mettre à jour' : 'Ajouter'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
            {totalItems} patient{totalItems > 1 ? 's' : ''}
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
                <TableHead>Médecin traitant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentPatients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    {loading ? (
                      <div className="flex flex-col items-center gap-3 justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
                        <span className="text-sm">Chargement des patients...</span>
                      </div>
                    ) : (searchTerm || filterStatus !== 'all' || filterBloodType !== 'all' || filterAgeRange !== 'all' || filterInsurance !== 'all' 
                      ? 'Aucun patient trouvé pour les critères de recherche' 
                      : 'Aucun patient enregistré')}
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
                        {patient.personnel?.nom_complet || 'Non assigné'}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(patient.status ?? patient.actif, patient.urgence, patient.statut)}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">
                        {patient.created_at ? new Date(patient.created_at).toLocaleDateString('fr-FR') : ''}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(patient)} title="Modifier">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(patient)} title="Supprimer" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleOpenQueueDialog(patient)} title="Ajouter à la file d'attente">
                          <Clock className="h-4 w-4 text-orange-500" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleViewMedicalRecord(patient)} title="Dossier médical">
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>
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
              {loading ? (
                <div className="flex flex-col items-center gap-3 justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
                  <span className="text-sm">Chargement des patients...</span>
                </div>
              ) : (searchTerm || filterStatus !== 'all' || filterBloodType !== 'all' || filterAgeRange !== 'all' || filterInsurance !== 'all' 
                ? 'Aucun patient trouvé pour les critères de recherche' 
                : 'Aucun patient enregistré')}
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
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Groupe:</span>
                      <span className="ml-1 font-medium">{patient.bloodType || 'Pas encore obtenu'}</span>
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
                    {getStatusBadge(patient.status ?? patient.actif, patient.urgence, patient.statut)}
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(patient)} title="Modifier">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(patient)} title="Supprimer" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleOpenQueueDialog(patient)} title="Ajouter à la file d'attente">
                        <Clock className="h-4 w-4 text-orange-500" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleViewMedicalRecord(patient)} title="Dossier médical">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Pagination serveur */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Page {currentPage} sur {totalPages} ({totalItems} patients)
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
              {getPageNumbers(currentPage, totalPages).map((pageNum, idx) => (
                pageNum === '...'
                  ? <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">...</span>
                  : <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="w-8 h-8 p-0"
                    >
                      {pageNum}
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
          {isMedicalRecordLoading && (
            <div className="py-8 text-center text-sm text-gray-500">Chargement du dossier médical...</div>
          )}
          {!isMedicalRecordLoading && selectedPatient && (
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
                    <div><span className="font-medium">Date de naissance:</span> {selectedPatient.dateOfBirth ? formatDate(selectedPatient.dateOfBirth) : 'N/A'}</div>
                    <div><span className="font-medium">Âge:</span> {getAge(selectedPatient.dateOfBirth)} ans</div>
                    <div><span className="font-medium">Genre:</span> {getSexeLabel(selectedPatient.gender || selectedPatient.sexe) || 'N/A'}</div>
                    <div><span className="font-medium">Profession:</span> {selectedPatient.profession || 'N/A'}</div>
                    <div><span className="font-medium">Groupe sanguin:</span> {selectedPatient.bloodType || 'Pas encore obtenu'}</div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div><span className="font-medium">Téléphone:</span> {selectedPatient.phone || 'N/A'}</div>
                    <div><span className="font-medium">Email:</span> {selectedPatient.email || 'N/A'}</div>
                    <div><span className="font-medium">Adresse:</span> {selectedPatient.address || 'N/A'}</div>
                    <div><span className="font-medium">Contact d'urgence:</span> {selectedPatient.emergencyContact || 'N/A'}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Signes vitaux</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="font-medium">Tension:</span> {selectedPatient.tension || 'N/A'}</div>
                    <div><span className="font-medium">Température:</span> {selectedPatient.temperature ? `${selectedPatient.temperature} °C` : 'N/A'}</div>
                    <div><span className="font-medium">Glycémie:</span> {selectedPatient.glycemie ? `${selectedPatient.glycemie}` : 'N/A'}</div>
                    <div><span className="font-medium">SpO₂:</span> {selectedPatient.spo2 ? `${selectedPatient.spo2} %` : 'N/A'}</div>
                    <div><span className="font-medium">FC:</span> {selectedPatient.fc ? `${selectedPatient.fc} bpm` : 'N/A'}</div>
                    <div><span className="font-medium">Poids:</span> {selectedPatient.poids ? `${selectedPatient.poids} kg` : 'N/A'}</div>
                    <div><span className="font-medium">Taille:</span> {selectedPatient.taille ? `${selectedPatient.taille} cm` : 'N/A'}</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 text-red-600">Allergies</h4>
                  <p className="text-sm">
                    {selectedPatient.allergies 
                      ? (Array.isArray(selectedPatient.allergies) 
                          ? selectedPatient.allergies.join(', ') 
                          : selectedPatient.allergies)
                      : 'Aucune allergie connue'}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Antécédents médicaux</h4>
                <p className="text-sm whitespace-pre-wrap">
                  {selectedPatient.medicalHistory 
                    ? (Array.isArray(selectedPatient.medicalHistory) 
                        ? selectedPatient.medicalHistory.join(', ') 
                        : selectedPatient.medicalHistory)
                    : 'Aucun antécédent'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 justify-between pt-4 border-t">
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowHistory(!showHistory)}>
                    <History className="mr-2 h-4 w-4" />
                    Historiques
                  </Button>
                  <Button
                    variant={selectedPatient?.urgence ? "destructive" : "outline"}
                    onClick={handleToggleUrgence}
                    disabled={togglingUrgence}
                    className={!selectedPatient?.urgence ? "text-orange-600 border-orange-300 hover:bg-orange-50" : ""}
                  >
                    <Heart className="mr-2 h-4 w-4" />
                    {selectedPatient?.urgence ? 'Retirer urgence' : 'Basculer en urgence'}
                  </Button>
                  <Button onClick={handleHospitaliser} className="bg-blue-600 hover:bg-blue-700">
                    <Activity className="mr-2 h-4 w-4" />
                    Hospitaliser
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsMedicalRecordOpen(false)}>
                    Fermer
                  </Button>
                  <Button onClick={() => { setIsMedicalRecordOpen(false); handleEdit(selectedPatient); }}>
                    <Edit className="mr-2 h-4 w-4" />
                    Modifier
                  </Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => {
                    const patientForTransfer = {
                      nom: selectedPatient.nom || '',
                      prenom: selectedPatient.prenom || selectedPatient.name || '',
                      age: selectedPatient.age || null,
                      adresse: selectedPatient.address || '',
                      profession: selectedPatient.profession || '',
                      telephone: selectedPatient.phone || '',
                      name: selectedPatient.name || '',
                      dateOfBirth: selectedPatient.dateOfBirth || '',
                      sexe: selectedPatient.sexe || selectedPatient.gender || '',
                      gender: selectedPatient.gender || selectedPatient.sexe || '',
                    };
                    const signesVitaux = {
                      ta: selectedPatient.tension || '',
                      tension: selectedPatient.tension || '',
                      temperature: selectedPatient.temperature || '',
                      spo2: selectedPatient.spo2 || '',
                      fc: selectedPatient.fc || '',
                      glycemie: selectedPatient.glycemie || '',
                      poids: selectedPatient.poids || '',
                      taille: selectedPatient.taille || '',
                    };
                    setTransfer('consultation', patientForTransfer, signesVitaux, null);
                    setIsMedicalRecordOpen(false);
                    navigate('/consultations');
                  }}>
                    <Stethoscope className="mr-2 h-4 w-4" />
                    Nouvelle consultation
                  </Button>
                </div>
              </div>
              {showHistory && (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <h4 className="font-semibold mb-3">Historique du patient</h4>
                  <PatientHistory patientId={selectedPatient.id} />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Confirmation Suppression */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
              <p className="text-sm">Êtes-vous sûr de vouloir supprimer ce patient ? Cette action est irréversible.</p>
            </div>
            {patientToDelete && (
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-medium">{patientToDelete.name}</p>
                <p className="text-sm text-gray-500">{patientToDelete.phone}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDeleteConfirmOpen(false); setPatientToDelete(null); }}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
              <Trash2 className="mr-2 h-4 w-4" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Ajouter à la file d'attente */}
      <Dialog open={isQueueDialogOpen} onOpenChange={setIsQueueDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mettre en file d'attente</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="font-medium text-lg">{patientForQueue?.name}</div>
            </div>
            
            <div className="space-y-2">
              <Label>Priorité</Label>
              <select 
                className="w-full border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={queuePriority}
                onChange={(e) => setQueuePriority(e.target.value)}
              >
                <option value="normal">Normal</option>
                <option value="urgence">Urgence</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Notes (optionnel)</Label>
              <textarea 
                className="w-full border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows="3"
                placeholder="Ex: Patient fiévreux, à voir rapidement"
                value={queueNotes}
                onChange={(e) => setQueueNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsQueueDialogOpen(false)}>Annuler</Button>
            <Button onClick={submitToQueue} className="bg-teal-600 hover:bg-teal-700">Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
});

export default PatientsPage;

function PatientHistory({ patientId }) {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!patientId) return;
    setLoading(true);
    apiLegacy.patients.getById(patientId)
      .then(res => {
        const payload = res?.data;
        const data = payload?.data || payload;
        console.log('Patient history data:', data);
        console.log('TraitementPatients:', data.traitementPatients);
        setPatient(data);
      })
      .catch(() => toast.error('Erreur lors du chargement de l\'historique'))
      .finally(() => setLoading(false));
  }, [patientId]);

  if (loading) return <p className="text-sm text-gray-500">Chargement...</p>;
  if (!patient) return null;

  const statusBadge = (statut) => {
    if (!statut || statut === 'en attente') {
      return <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700">En attente</span>;
    }
    if (statut === 'termine' || statut === 'fait') {
      return <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-green-100 text-green-700">Terminé</span>;
    }
    return <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-600">Non défini</span>;
  };

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {patient.consultations?.length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-teal-700 mb-1">Consultations ({patient.consultations.length})</h5>
          <div className="space-y-1">
            {patient.consultations.map(c => (
              <div key={c.id} className="text-xs bg-white rounded p-2 border flex flex-col gap-2">
                <div>
                  <span className="font-medium">{formatDate(c.date || c.consultation_date)}</span>
                  {' — '}{c.motif || c.reason || 'Motif non spécifié'}
                  {(c.diagnostic || c.diagnosis) && <span className="text-gray-500"> — {c.diagnostic || c.diagnosis}</span>}
                </div>
                {c.antecedents_medicaux && (
                  <div className="text-gray-600 text-xs whitespace-pre-wrap">
                    <span className="font-medium">Antécédents médicaux :</span> {c.antecedents_medicaux}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {patient.analyses?.length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-purple-700 mb-1">Analyses ({patient.analyses.length})</h5>
          <div className="space-y-1">
            {patient.analyses.map(a => (
              <div key={a.id} className="text-xs bg-white rounded p-2 border flex justify-between items-start">
                <div>
                  <span className="font-medium">{formatDate(a.date_analyse || a.created_at)}</span>
                  {' — '}{a.analyses || a.type_analyse || 'Analyse'}
                </div>
                <div>
                  {statusBadge(a.statut)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {patient.traitements?.length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-blue-700 mb-1">Traitements ({patient.traitements.length})</h5>
          <div className="space-y-1">
            {patient.traitements.map(t => (
              <div key={t.id} className="text-xs bg-white rounded p-2 border flex justify-between items-start">
                <div>
                  <span className="font-medium">{formatDate(t.date || t.created_at)}</span>
                  {' — '}{t.medicamentObj?.nom || t.medicament || 'Médicament non spécifié'}
                  {(t.medicamentObj?.dosage || t.dose_1) && <span className="text-gray-500"> ({t.medicamentObj?.dosage || t.dose_1})</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {patient.traitementPatients?.length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-orange-700 mb-1">Hospitalisations / Traitements ({patient.traitementPatients.length})</h5>
          <div className="space-y-1">
            {patient.traitementPatients.map(tp => (
              <div key={tp.id} className="text-xs bg-white rounded p-2 border flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{formatDate(tp.created_at)}</span>
                  {tp.statut && (
                    <span className={`px-1.5 py-0.5 rounded text-xs ${
                      tp.statut === 'hospitalisé' || tp.statut === 'hospitalise' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tp.statut}
                    </span>
                  )}
                </div>
                {tp.personnel && (
                  <div className="text-gray-500 text-xs">
                    Par: {tp.personnel.nom_complet || `${tp.personnel.prenom} ${tp.personnel.nom}`}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {patient.echo_cpn?.length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-pink-700 mb-1">Échographies / CPN ({patient.echo_cpn.length})</h5>
          <div className="space-y-1">
            {patient.echo_cpn.map(e => (
              <div key={e.id} className="text-xs bg-white rounded p-2 border">
                <span className="font-medium">{formatDate(e.created_at)}</span>
                {' — '}{e.type === 'echo' ? 'Échographie' : e.type === 'cpn' ? 'Consultation prénatale' : e.type || 'Consultation prénatale'}
              </div>
            ))}
          </div>
        </div>
      )}
      {(!patient.consultations?.length && !patient.analyses?.length && !patient.traitements?.length && !patient.traitementPatients?.length && !patient.echo_cpn?.length) && (
        <p className="text-sm text-gray-400">Aucun historique médical trouvé</p>
      )}
    </div>
  );
}
