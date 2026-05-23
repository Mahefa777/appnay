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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { ExportButton } from './ExportButton';
import { useApp } from '../context/AppContext.jsx';
import { Patient, Appointment } from '../types';
import { toast } from 'sonner';

export function PatientModule() {
  const { patients, addPatient, appointments, addAppointment, updatePatient } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [viewType, setViewType] = useState<'dossier' | 'vitals' | 'appointments' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Appointment form state
  const [newAptDate, setNewAptDate] = useState<Date | undefined>(new Date());
  const [newAptTime, setNewAptTime] = useState('09:00');
  const [newAptType, setNewAptType] = useState('Consultation');
  
  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    gender: 'M' as 'M' | 'F',
    birthDate: '',
    birthPlace: '',
    nationality: 'Malagasy',
    maritalStatus: 'Célibataire',
    profession: '',
    address: '',
    neighborhood: '',
    phone: '',
    insurance: '',
    status: 'active' as const,
    medicalHistory: [] as string[],
    allergies: [] as string[],
    chronicDiseases: [] as string[]
  });

  const filteredPatients = patients.filter(p => 
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.internalId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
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
      doctorId: 'D001', // Default doctor
      startTime: newAptTime,
      endTime: newAptTime, // Simplified
      priority: 'normal',
      reason: newAptType
    });
    
    toast.success('Rendez-vous ajouté');
  };

  const handleUpdatePatient = () => {
    if (!selectedPatient || !editData) return;
    updatePatient(selectedPatient.id, editData);
    setSelectedPatient({ ...selectedPatient, ...editData });
    setIsEditing(false);
    toast.success('Informations mises à jour');
  };

  const startEditing = () => {
    setEditData({ ...selectedPatient });
    setIsEditing(true);
  };

  const handleSubmit = () => {
    if (!formData.firstName || !formData.lastName) {
      toast.error('Veuillez remplir le nom et le prénom');
      return;
    }
    addPatient(formData);
    setIsAddDialogOpen(false);
    toast.success('Patient enregistré avec succès');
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
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Patients</h1>
          <p className="text-gray-500">Gérez les dossiers médicaux et les informations des patients.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger render={<Button className="bg-teal-600 hover:bg-teal-700" />}>
            <UserPlus className="mr-2 h-4 w-4" /> Nouveau Patient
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
                  onChange={e => setFormData({...formData, gender: e.target.value as 'M' | 'F'})}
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
            {paginatedPatients.map((patient) => (
              <TableRow key={patient.id} className="cursor-pointer hover:bg-gray-50">
                <TableCell className="font-mono text-xs font-medium">{patient.internalId}</TableCell>
                <TableCell>
                  <div className="font-medium">{patient.firstName} {patient.lastName}</div>
                  <div className="text-xs text-gray-500">{patient.profession}</div>
                </TableCell>
                <TableCell>{patient.gender}</TableCell>
                <TableCell>{patient.birthDate ? new Date().getFullYear() - new Date(patient.birthDate).getFullYear() : '?'} ans</TableCell>
                <TableCell>{patient.phone}</TableCell>
                <TableCell>
                  <Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className={patient.status === 'active' ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}>
                    {patient.status === 'active' ? 'Actif' : patient.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title="Dossier Médical" 
                      onClick={() => {
                        setSelectedPatient(patient);
                        setViewType('dossier');
                        toast.info(`Dossier de ${patient.firstName} ouvert`);
                      }}
                    >
                      <FileText className="h-4 w-4 text-teal-600" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title="Signes Vitaux" 
                      onClick={() => {
                        setSelectedPatient(patient);
                        setViewType('vitals');
                        toast.info(`Signes vitaux de ${patient.firstName}`);
                      }}
                    >
                      <Activity className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title="Rendez-vous" 
                      onClick={() => {
                        setSelectedPatient(patient);
                        setViewType('appointments');
                        toast.info(`Rendez-vous de ${patient.firstName}`);
                      }}
                    >
                      <CalendarIcon className="h-4 w-4 text-purple-600" />
                    </Button>
                    
                    <StatusPopover 
                      patient={patient} 
                      onUpdate={(status) => {
                        updatePatient(patient.id, { status });
                        toast.success(`Statut mis à jour : ${status}`);
                      }}
                      onArchive={() => {
                        updatePatient(patient.id, { status: 'archived' });
                        toast.success('Patient archivé');
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-2">
        <p className="text-sm text-gray-500">
          Affichage de <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> à <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredPatients.length)}</span> sur <span className="font-medium">{filteredPatients.length}</span> patients
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Précédent
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                className={currentPage === page ? "bg-teal-600 hover:bg-teal-700" : ""}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Suivant <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Patient Detail Dialog */}
      <Dialog open={!!selectedPatient} onOpenChange={(open) => {
        if (!open) {
          setSelectedPatient(null);
          setIsEditing(false);
        }
      }}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {viewType === 'dossier' ? 'Dossier Médical' : viewType === 'vitals' ? 'Signes Vitaux' : 'Rendez-vous'} - {selectedPatient?.firstName} {selectedPatient?.lastName}
            </DialogTitle>
          </DialogHeader>
          
          {selectedPatient && viewType === 'dossier' && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase font-bold mb-1">ID Dossier</p>
                  <p className="font-mono font-medium">{selectedPatient.internalId}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase font-bold mb-1">Sexe</p>
                  {isEditing ? (
                    <select 
                      className="w-full h-8 px-2 rounded-md border border-input bg-background text-sm"
                      value={editData.gender}
                      onChange={e => setEditData({...editData, gender: e.target.value as 'M' | 'F'})}
                    >
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  ) : (
                    <p className="font-medium">{selectedPatient.gender === 'M' ? 'Masculin' : 'Féminin'}</p>
                  )}
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase font-bold mb-1">Âge</p>
                  <p className="font-medium">{new Date().getFullYear() - new Date(selectedPatient.birthDate).getFullYear()} ans</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold border-b pb-2">Informations Personnelles</h4>
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                  <div className="flex flex-col gap-1 border-b py-1">
                    <span className="text-gray-500 text-xs">Nationalité:</span>
                    {isEditing ? (
                      <Input 
                        className="h-8" 
                        value={editData.nationality} 
                        onChange={e => setEditData({...editData, nationality: e.target.value})} 
                      />
                    ) : (
                      <span className="font-medium">{selectedPatient.nationality}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 border-b py-1">
                    <span className="text-gray-500 text-xs">État Civil:</span>
                    {isEditing ? (
                      <Input 
                        className="h-8" 
                        value={editData.maritalStatus} 
                        onChange={e => setEditData({...editData, maritalStatus: e.target.value})} 
                      />
                    ) : (
                      <span className="font-medium">{selectedPatient.maritalStatus}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 border-b py-1">
                    <span className="text-gray-500 text-xs">Profession:</span>
                    {isEditing ? (
                      <Input 
                        className="h-8" 
                        value={editData.profession} 
                        onChange={e => setEditData({...editData, profession: e.target.value})} 
                      />
                    ) : (
                      <span className="font-medium">{selectedPatient.profession}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 border-b py-1">
                    <span className="text-gray-500 text-xs">Téléphone:</span>
                    {isEditing ? (
                      <Input 
                        className="h-8" 
                        value={editData.phone} 
                        onChange={e => setEditData({...editData, phone: e.target.value})} 
                      />
                    ) : (
                      <span className="font-medium">{selectedPatient.phone}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 border-b py-1 col-span-2">
                    <span className="text-gray-500 text-xs">Adresse:</span>
                    {isEditing ? (
                      <Input 
                        className="h-8" 
                        value={editData.address} 
                        onChange={e => setEditData({...editData, address: e.target.value})} 
                      />
                    ) : (
                      <span className="font-medium">{selectedPatient.address}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="font-semibold text-red-600 flex items-center gap-2">
                    <Activity className="h-4 w-4" /> Allergies
                  </h4>
                  {isEditing ? (
                    <div className="space-y-2">
                      <Input 
                        placeholder="Ajouter une allergie (séparées par des virgules)" 
                        value={editData.allergies.join(', ')}
                        onChange={e => setEditData({...editData, allergies: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '')})}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedPatient.allergies.length > 0 ? (
                        selectedPatient.allergies.map((a, i) => (
                          <Badge key={i} variant="outline" className="border-red-200 bg-red-50 text-red-700">{a}</Badge>
                        ))
                      ) : (
                        <span className="text-sm text-gray-400 italic">Aucune allergie connue</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-blue-600 flex items-center gap-2">
                    <History className="h-4 w-4" /> Antécédents
                  </h4>
                  {isEditing ? (
                    <div className="space-y-2">
                      <Input 
                        placeholder="Ajouter un antécédent (séparés par des virgules)" 
                        value={editData.medicalHistory.join(', ')}
                        onChange={e => setEditData({...editData, medicalHistory: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '')})}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedPatient.medicalHistory.length > 0 ? (
                        selectedPatient.medicalHistory.map((h, i) => (
                          <Badge key={i} variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">{h}</Badge>
                        ))
                      ) : (
                        <span className="text-sm text-gray-400 italic">Aucun antécédent majeur</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {selectedPatient && viewType === 'vitals' && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Température', key: 'temp', value: '37.2', unit: '°C', status: 'Normal' },
                  { label: 'Tension', key: 'bp', value: '120/80', unit: 'mmHg', status: 'Normal' },
                  { label: 'Pouls', key: 'pulse', value: '72', unit: 'bpm', status: 'Normal' },
                  { label: 'Poids', key: 'weight', value: '68', unit: 'kg', status: '-' },
                ].map((v, i) => (
                  <div key={i} className="p-4 border rounded-xl bg-gray-50/50 text-center">
                    <p className="text-xs text-gray-500 font-medium mb-1">{v.label}</p>
                    {isEditing ? (
                      <Input 
                        className="h-8 text-center font-bold" 
                        defaultValue={v.value}
                      />
                    ) : (
                      <p className="text-xl font-bold text-teal-700">{v.value}<span className="text-sm font-normal text-gray-400 ml-1">{v.unit}</span></p>
                    )}
                    <p className="text-[10px] font-bold text-green-600 mt-1 uppercase tracking-wider">{v.status}</p>
                  </div>
                ))}
              </div>
              
              <div className="p-6 border rounded-xl bg-white">
                <h4 className="font-semibold mb-4">Historique des constantes</h4>
                <div className="space-y-3">
                  {[
                    { date: '08/04/2026', temp: '37.5', bp: '130/85', pulse: '78' },
                    { date: '01/04/2026', temp: '37.0', bp: '120/80', pulse: '72' },
                  ].map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                      <span className="font-medium">{h.date}</span>
                      <div className="flex gap-4 text-gray-500">
                        <span>T°: {h.temp}°C</span>
                        <span>TA: {h.bp}</span>
                        <span>P: {h.pulse}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedPatient && viewType === 'appointments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-purple-600" /> Nouveau Rendez-vous
                </h4>
                <div className="p-4 border rounded-xl bg-gray-50/50 space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Date</label>
                    <Calendar
                      mode="single"
                      selected={newAptDate}
                      onSelect={setNewAptDate}
                      className="rounded-md border bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase">Heure</label>
                      <Input 
                        type="time" 
                        value={newAptTime} 
                        onChange={e => setNewAptTime(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
                      <select 
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                        value={newAptType}
                        onChange={e => setNewAptType(e.target.value)}
                      >
                        <option>Consultation</option>
                        <option>Suivi</option>
                        <option>Urgence</option>
                        <option>Examen</option>
                      </select>
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    onClick={handleAddAppointment}
                  >
                    Confirmer le RDV
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600" /> Historique & À venir
                </h4>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {patientAppointments.length > 0 ? (
                    patientAppointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((apt) => (
                      <div key={apt.id} className="p-3 border rounded-lg bg-white shadow-sm flex justify-between items-center">
                        <div>
                          <p className="font-medium text-sm">{apt.type}</p>
                          <p className="text-xs text-gray-500">{new Date(apt.date).toLocaleDateString('fr-FR')} à {apt.time}</p>
                        </div>
                        <Badge variant={apt.status === 'scheduled' ? 'outline' : 'secondary'} className={apt.status === 'scheduled' ? 'border-purple-200 text-purple-700 bg-purple-50' : ''}>
                          {apt.status === 'scheduled' ? 'Prévu' : apt.status}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-gray-400">
                      <CalendarIcon className="h-12 w-12 mx-auto mb-2 opacity-20" />
                      <p className="text-sm italic">Aucun rendez-vous enregistré</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setSelectedPatient(null);
              setIsEditing(false);
            }}>Fermer</Button>
            
            {isEditing ? (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  <X className="mr-2 h-4 w-4" /> Annuler
                </Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleUpdatePatient}>
                  <Check className="mr-2 h-4 w-4" /> Enregistrer les modifications
                </Button>
              </div>
            ) : (
              <>
                {viewType === 'dossier' && (
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={startEditing}>Modifier le dossier</Button>
                )}
                {viewType === 'vitals' && (
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={startEditing}>Modifier les mesures</Button>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusPopover({ 
  patient, 
  onUpdate, 
  onArchive 
}: { 
  patient: Patient, 
  onUpdate: (status: Patient['status']) => void,
  onArchive: () => void
}) {
  const statuses: { label: string, value: Patient['status'], color: string }[] = [
    { label: 'Actif', value: 'active', color: 'bg-green-500' },
    { label: 'En traitement', value: 'treatment', color: 'bg-blue-500' },
    { label: 'En consultation', value: 'consultation', color: 'bg-purple-500' },
    { label: 'En attente', value: 'waiting', color: 'bg-yellow-500' },
    { label: 'Urgent', value: 'urgent', color: 'bg-red-500' },
    { label: 'Décédé', value: 'deceased', color: 'bg-gray-800' },
  ];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="end">
        <div className="p-3 border-b bg-gray-50/50">
          <h4 className="text-sm font-bold uppercase tracking-wider text-gray-500">Statut</h4>
        </div>
        <div className="p-1">
          {statuses.map((s) => (
            <Button
              key={s.value}
              variant="ghost"
              className="w-full justify-start font-normal h-9 px-3"
              onClick={() => onUpdate(s.value)}
            >
              <div className={`w-2 h-2 rounded-full ${s.color} mr-3`} />
              {s.label}
              {patient.status === s.value && <Check className="ml-auto h-4 w-4 text-teal-600" />}
            </Button>
          ))}
        </div>
        <div className="p-1 border-t bg-gray-50/30">
          <Button
            variant="ghost"
            className="w-full justify-start font-normal h-9 px-3 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={onArchive}
          >
            <Archive className="w-4 h-4 mr-3" />
            Archiver le patient
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
