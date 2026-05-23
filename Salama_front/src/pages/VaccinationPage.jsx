import { useState } from 'react';
import { Syringe, Plus, Search, Filter, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { toast } from 'sonner';

export default function VaccinationPage() {
  const { user } = useAuth();
  const [vaccinations, setVaccinations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    vaccineName: '',
    doseNumber: 1,
    dateAdministered: new Date().toISOString().split('T')[0],
    batchNumber: '',
    administratedBy: '',
    nextDueDate: '',
    status: 'complété',
    siteInjection: 'Bras Gauche',
    reactions: ''
  });

  const vaccineTypes = [
    'BCG',
    'DTP (Diphtérie-Tétanos-Poliomyélite)',
    'Hépatite B',
    'Hib (Haemophilus influenzae type b)',
    'Pneumocoque',
    'ROR (Rougeole-Oreillons-Rubéole)',
    'Varicelle',
    'Méningocoque',
    'Grippe Saisonnière',
    'Hépatite A',
    'Tétanos-Diphtérie-Coqueluche',
    'Poliomyélite',
    'Fièvre Jaune',
    'Typhoïde',
    'HPV',
    'COVID-19'
  ];

  const injectionSites = [
    'Bras Gauche',
    'Bras Droit',
    'Cuisse Gauche',
    'Cuisse Droite',
    'Fesse Gauche',
    'Fesse Droite',
    'Épaule Gauche',
    'Épaule Droite'
  ];

  const filteredVaccinations = vaccinations.filter(vac => {
    const matchesSearch = vac.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vac.vaccineName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && vac.status === filterStatus;
  });

  const handleSave = () => {
    if (!formData.patientId || !formData.vaccineName) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    const patient = patients.find(p => p.id === formData.patientId);
    const doctor = doctors.find(d => d.id === formData.doctorId);

    const vaccinationData = {
      id: `VAC${String(vaccinations.length + 1).padStart(3, '0')}`,
      patientId: formData.patientId,
      doctorId: formData.doctorId,
      patientName: patient?.name || 'Inconnu',
      doctorName: doctor?.name || 'Inconnu',
      vaccineName: formData.vaccineName,
      doseNumber: parseInt(formData.doseNumber),
      dateAdministered: formData.dateAdministered,
      batchNumber: formData.batchNumber,
      administratedBy: formData.administratedBy,
      nextDueDate: formData.nextDueDate || null,
      status: formData.status,
      siteInjection: formData.siteInjection,
      reactions: formData.reactions
    };

    setVaccinations(prev => [...prev, vaccinationData]);
    toast.success('Vaccination enregistrée avec succès');
    resetForm();
    setIsDialogOpen(false);
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      vaccineName: '',
      doseNumber: 1,
      dateAdministered: new Date().toISOString().split('T')[0],
      batchNumber: '',
      administratedBy: '',
      nextDueDate: '',
      status: 'complété',
      siteInjection: 'Bras Gauche',
      reactions: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'complété':
        return <Badge className="bg-green-100 text-green-800">Complété</Badge>;
      case 'en_attente':
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>;
      case 'retard':
        return <Badge className="bg-red-100 text-red-800">Retard</Badge>;
      case 'annulé':
        return <Badge className="bg-gray-100 text-gray-800">Annulé</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const daysUntilDue = (nextDueDate) => {
    if (!nextDueDate) return null;
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vaccination</h1>
          <p className="text-gray-500">Suivi des vaccinations et immunisations.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={filteredVaccinations.map(vac => ({
              Patient: vac.patientName,
              Vaccin: vac.vaccineName,
              'Dose N°': vac.doseNumber,
              'Date administration': vac.dateAdministered,
              'Prochaine dose': vac.nextDueDate || 'N/A',
              Statut: vac.status,
              'Site injection': vac.siteInjection
            }))}
            fileName={`Vaccinations_${new Date().toISOString().split('T')[0]}`}
            title="Vaccinations - Centre Médical Salama"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" /> Nouvelle Vaccination
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Nouvelle Vaccination</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} className="border rounded p-2">
                    <option value="">Patient</option>
                    {patients?.map(patient => (
                      <option key={patient.id} value={patient.id}>{patient.name}</option>
                    ))}
                  </select>
                  <select value={formData.doctorId} onChange={(e) => setFormData({...formData, doctorId: e.target.value})} className="border rounded p-2">
                    <option value="">Médecin</option>
                    {doctors?.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Vaccin *</label>
                  <select value={formData.vaccineName} onChange={(e) => setFormData({...formData, vaccineName: e.target.value})} className="w-full border rounded p-2">
                    <option value="">Sélectionner un vaccin</option>
                    {vaccineTypes.map(vaccine => (
                      <option key={vaccine} value={vaccine}>{vaccine}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Numéro de dose</label>
                    <select value={formData.doseNumber} onChange={(e) => setFormData({...formData, doseNumber: parseInt(e.target.value)})} className="w-full border rounded p-2">
                      <option value={1}>Dose 1</option>
                      <option value={2}>Dose 2</option>
                      <option value={3}>Dose 3</option>
                      <option value={4}>Dose 4</option>
                      <option value={5}>Rappel</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Date d'administration *</label>
                    <Input type="date" value={formData.dateAdministered} onChange={(e) => setFormData({...formData, dateAdministered: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Numéro de lot</label>
                    <Input value={formData.batchNumber} onChange={(e) => setFormData({...formData, batchNumber: e.target.value})} placeholder="ABC123456" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Administré par</label>
                    <Input value={formData.administratedBy} onChange={(e) => setFormData({...formData, administratedBy: e.target.value})} placeholder="Nom de l'infirmier" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Prochaine dose</label>
                    <Input type="date" value={formData.nextDueDate} onChange={(e) => setFormData({...formData, nextDueDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Site d'injection</label>
                    <select value={formData.siteInjection} onChange={(e) => setFormData({...formData, siteInjection: e.target.value})} className="w-full border rounded p-2">
                      {injectionSites.map(site => (
                        <option key={site} value={site}>{site}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Statut</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full border rounded p-2">
                    <option value="complété">Complété</option>
                    <option value="en_attente">En attente</option>
                    <option value="retard">Retard</option>
                    <option value="annulé">Annulé</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Réactions</label>
                  <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.reactions} onChange={(e) => setFormData({...formData, reactions: e.target.value})} placeholder="Réactions observées..." />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Enregistrer</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher une vaccination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded p-2"
          >
            <option value="all">Tous les statuts</option>
            <option value="complété">Complétées</option>
            <option value="en_attente">En attente</option>
            <option value="retard">En retard</option>
            <option value="annulé">Annulées</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredVaccinations.length} vaccination{filteredVaccinations.length > 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid gap-4">
        {filteredVaccinations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Syringe className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune vaccination enregistrée</p>
            </CardContent>
          </Card>
        ) : (
          filteredVaccinations.map((vac) => {
            const daysLeft = daysUntilDue(vac.nextDue_date);
            return (
              <Card key={vac.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Syringe className="h-5 w-5 text-teal-600" />
                        <CardTitle>{vac.vaccine_name}</CardTitle>
                        <span className="text-sm text-gray-500">Dose {vac.dose_number}</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Admin. le {vac.date_administered} • Lot: {vac.batch_number} • Par {vac.administratedBy}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Patient: {vac.patient_name} | Médecin: {vac.doctor_name}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {getStatusBadge(vac.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">Site d'Injection</div>
                      <div className="text-sm font-medium">{vac.site_injection}</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">Prochaine Dose</div>
                      <div className="text-sm font-medium">{vac.next_due_date || 'Non planifiée'}</div>
                      {vac.next_due_date && (
                        <div className={`text-xs font-semibold mt-1 ${daysLeft < 0 ? 'text-red-600' : daysLeft < 30 ? 'text-orange-600' : 'text-green-600'}`}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)}j en retard` : `${daysLeft}j`}
                        </div>
                      )}
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">Statut</div>
                      <div className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                        {getStatusBadge(vac.status)}
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">Réactions</div>
                      <div className="text-sm font-medium">{vac.reactions || 'Aucune'}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
