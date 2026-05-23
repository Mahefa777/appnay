import { useState } from 'react';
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
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover.jsx";
import { Calendar } from "@/components/ui/calendar.jsx";
import { ExportButton } from './ExportButton.jsx';
import { useApp } from '../context/AppContext.jsx';
import { usePatients, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { toast } from 'sonner';

export function PatientModule() {
  const { addAppointment } = useApp();
  const { data: patients, loading, error, execute: refreshPatients } = usePatients();
  const { execute: createPatient } = useApi(apiService.patients.create);
  const { execute: updatePatientApi } = useApi(apiService.patients.update);
  const { execute: deletePatientApi } = useApi(apiService.patients.delete);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewType, setViewType] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [newAptDate, setNewAptDate] = useState(new Date());
  const [newAptTime, setNewAptTime] = useState('09:00');
  const [newAptType, setNewAptType] = useState('Consultation');
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    gender: 'M',
    birthDate: '',
    birthPlace: '',
    nationality: 'Malagasy',
    maritalStatus: 'Célibataire',
    profession: '',
    address: '',
    neighborhood: '',
    phone: '',
    insurance: '',
    status: 'active',
    medicalHistory: [],
    allergies: [],
    chronicDiseases: []
  });

  const filteredPatients = patients?.data?.filter(p => 
    `${p.name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.id && p.id.toString().includes(searchTerm.toLowerCase()))
  ) || [];

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const patientAppointments = appointments.filter(apt => apt.patientId === selectedPatient?.id);

  const handleAddAppointment = () => {
    if (!selectedPatient || !newAptDate) return;
    
    addAppointment({
      patientId: selectedPatient.id,
      date: newAptDate.toISOString().split('T')[0],
      time: newAptTime,
      type: newAptType,
      status: 'scheduled',
      doctorId: 'D001',
      startTime: newAptTime,
      endTime: newAptTime,
      priority: 'normal',
      reason: newAptType
    });
    
    toast.success('Rendez-vous ajouté');
  };

  const handleUpdatePatient = async () => {
    if (!selectedPatient || !editData) return;
    try {
      await updatePatientApi(selectedPatient.id, editData);
      setSelectedPatient({ ...selectedPatient, ...editData });
      setIsEditing(false);
      toast.success('Informations mises à jour');
      refreshPatients();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const startEditing = () => {
    setEditData({ ...selectedPatient });
    setIsEditing(true);
  };

  const handleDeletePatient = async (patientId) => {
    try {
      await deletePatientApi(patientId);
      toast.success('Patient supprimé avec succès');
      refreshPatients();
      if (selectedPatient?.id === patientId) {
        setSelectedPatient(null);
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression du patient');
    }
  };

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.lastName) {
      toast.error('Veuillez remplir le nom et le prénom');
      return;
    }
    try {
      await createPatient(formData);
      setIsAddDialogOpen(false);
      toast.success('Patient enregistré avec succès');
      refreshPatients();
      setFormData({
        firstName: '',
        lastName: '',
        gender: 'M',
        birthDate: '',
        birthPlace: '',
        nationality: 'Malagasy',
        maritalStatus: 'Célibataire',
        profession: '',
        address: '',
        neighborhood: '',
        phone: '',
        insurance: '',
        status: 'active',
        medicalHistory: [],
        allergies: [],
        chronicDiseases: []
      });
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement du patient');
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement des patients...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des patients: {error}</p>
          <Button onClick={refreshPatients} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Patients</h1>
          <p className="text-gray-500">Gérez les dossiers médicaux et les informations des patients.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <UserPlus className="mr-2 h-4 w-4" /> Nouveau Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Enregistrer un nouveau patient</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom</label>
                <Input 
                  value={formData.lastName} 
                  onChange={e => setFormData({...formData, lastName: e.target.value})}
                  placeholder="Nom du patient" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Prénom</label>
                <Input 
                  value={formData.firstName} 
                  onChange={e => setFormData({...formData, firstName: e.target.value})}
                  placeholder="Prénom du patient" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Date de naissance</label>
                <Input 
                  type="date" 
                  value={formData.birthDate}
                  onChange={e => setFormData({...formData, birthDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Sexe</label>
                <select 
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={formData.gender}
                  onChange={e => setFormData({...formData, gender: e.target.value})}
                >
                  <option value="M">Masculin</option>
                  <option value="F">Féminin</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Téléphone</label>
                <Input 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="+261 ..." 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Assurance</label>
                <Input 
                  value={formData.insurance}
                  onChange={e => setFormData({...formData, insurance: e.target.value})}
                  placeholder="ARO, Ny Havana, etc." 
                />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium">Adresse</label>
                <Input 
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  placeholder="Adresse complète" 
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Enregistrer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Rechercher par nom ou numéro de dossier..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <ExportButton 
          data={filteredPatients.map(p => ({
            'ID Dossier': p.internalId,
            'Nom': p.lastName,
            'Prénom': p.firstName,
            'Sexe': p.gender,
            'Date de Naissance': p.birthDate,
            'Téléphone': p.phone,
            'Adresse': p.address,
            'Assurance': p.insurance,
            'Statut': p.status
          }))}
          fileName={`Liste_Patients_${new Date().toISOString().split('T')[0]}`}
          title="Liste des Patients - Centre Médical Salama"
          variant="outline"
        />
        <Button variant="outline">
          <Filter className="mr-2 h-4 w-4" /> Filtres
        </Button>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID Dossier</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Sexe</TableHead>
              <TableHead>Âge</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPatients.map((patient) => {
              const age = patient.date_of_birth ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear() : 'N/A';
              return (
                <TableRow key={patient.id}>
                  <TableCell className="font-mono text-xs font-medium">#{patient.id}</TableCell>
                  <TableCell className="font-medium">{patient.name}</TableCell>
                  <TableCell>{patient.gender || 'N/A'}</TableCell>
                  <TableCell>{age}</TableCell>
                  <TableCell>{patient.phone || 'N/A'}</TableCell>
                  <TableCell>
                    <Badge className="bg-green-100 text-green-700">
                      Actif
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedPatient(patient)}>Voir dossier</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => startEditing()}>Éditer</DropdownMenuItem>
                        <DropdownMenuItem>Imprimer</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeletePatient(patient.id)} className="text-red-600">Supprimer</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
