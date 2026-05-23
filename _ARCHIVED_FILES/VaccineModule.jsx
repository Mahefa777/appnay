import { useState } from 'react';
import { Plus, Trash2, CheckCircle, AlertCircle, Syringe } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { useVaccinations, usePatients, useDoctors, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { toast } from 'sonner';

export function VaccineModule() {
  const { data: vaccinations, loading, error, execute: refreshVaccinations } = useVaccinations();
  const { data: patients } = usePatients();
  const { data: doctors } = useDoctors();
  const { execute: createVaccination } = useApi(apiService.vaccinations.create);
  const { execute: updateVaccination } = useApi(apiService.vaccinations.update);
  const { execute: deleteVaccination } = useApi(apiService.vaccinations.delete);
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

  const vaccineList = [
    'COVID-19 (Pfizer)',
    'COVID-19 (Moderna)',
    'COVID-19 (AstraZeneca)',
    'Grippe Saisonnière',
    'Hépatite A',
    'Hépatite B',
    'Rougeole-Rubéole-Oreillons',
    'Varicelle',
    'Tétanos-Diphtérie-Coqueluche',
    'Poliomyélite',
    'Fièvre Jaune',
    'Typhoïde'
  ];

  const getPatientName = (id) => {
    const patient = patients?.data?.find(p => p.id === id);
    return patient ? patient.name : 'Inconnu';
  };

  const getDoctorName = (id) => {
    const doctor = doctors?.data?.find(d => d.id === id);
    return doctor ? doctor.name : 'Inconnu';
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement des vaccinations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des vaccinations: {error}</p>
          <Button onClick={refreshVaccinations} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    try {
      const vaccinationData = {
        patient_id: formData.patientId,
        doctor_id: formData.doctorId,
        vaccine_name: formData.vaccineName,
        dose_number: parseInt(formData.doseNumber),
        date_administered: formData.dateAdministered,
        batch_number: formData.batchNumber,
        administrated_by: formData.administratedBy,
        next_due_date: formData.nextDueDate || null,
        status: formData.status,
        site_injection: formData.siteInjection,
        reactions: formData.reactions
      };

      await createVaccination(vaccinationData);
      toast.success('Vaccination enregistrée avec succès');
      refreshVaccinations();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement de la vaccination');
    }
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

  const handleDelete = async (id) => {
    try {
      await deleteVaccination(id);
      toast.success('Vaccination supprimée avec succès');
      refreshVaccinations();
    } catch (error) {
      toast.error('Erreur lors de la suppression de la vaccination');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'complété':
        return { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Complété' };
      case 'dû_bientôt':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertCircle, label: 'Dû Bientôt' };
      case 'en_retard':
        return { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle, label: 'En Retard' };
      case 'non_planifié':
        return { bg: 'bg-gray-100', text: 'text-gray-800', icon: AlertCircle, label: 'Non Planifié' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', icon: AlertCircle, label: status };
    }
  };

  const daysUntilDue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vaccination</h1>
          <p className="text-gray-500">Historique et suivi des vaccinations et immunisations.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Enregistrer Vaccination
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Enregistrer une Vaccination</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <Input type="text" value={formData.patientName} placeholder="Nom du Patient" readOnly className="bg-gray-50" />
                <Input type="text" value={formData.patientId} placeholder="ID Patient" readOnly className="bg-gray-50" />
              </div>

              <div>
                <label className="text-sm font-medium">Vaccin</label>
                <Select value={formData.vaccineName} onValueChange={(val) => setFormData({...formData, vaccineName: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un vaccin" />
                  </SelectTrigger>
                  <SelectContent>
                    {vaccineList.map((vaccine) => (
                      <SelectItem key={vaccine} value={vaccine}>
                        {vaccine}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Dose Numéro</label>
                  <Input type="number" min="1" value={formData.doseNumber} onChange={(e) => setFormData({...formData, doseNumber: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium">Date d'Administration</label>
                  <Input type="date" value={formData.dateAdministered} onChange={(e) => setFormData({...formData, dateAdministered: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium">Numéro de Lot</label>
                  <Input type="text" value={formData.batchNumber} onChange={(e) => setFormData({...formData, batchNumber: e.target.value})} placeholder="Batch #" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input type="text" value={formData.administratedBy} onChange={(e) => setFormData({...formData, administratedBy: e.target.value})} placeholder="Administré par" />
                <Select value={formData.siteInjection} onValueChange={(val) => setFormData({...formData, siteInjection: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bras Gauche">Bras Gauche</SelectItem>
                    <SelectItem value="Bras Droit">Bras Droit</SelectItem>
                    <SelectItem value="Fesse Gauche">Fesse Gauche</SelectItem>
                    <SelectItem value="Fesse Droite">Fesse Droite</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Date Prochaine Dose</label>
                  <Input type="date" value={formData.nextDueDate} onChange={(e) => setFormData({...formData, nextDueDate: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium">Statut</label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="complété">Complété</SelectItem>
                      <SelectItem value="dû_bientôt">Dû Bientôt</SelectItem>
                      <SelectItem value="en_retard">En Retard</SelectItem>
                      <SelectItem value="non_planifié">Non Planifié</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Réactions</label>
                <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.reactions} onChange={(e) => setFormData({...formData, reactions: e.target.value})} placeholder="Ex: Aucune, légère douleur, etc." />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Enregistrer</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {vaccinations?.data?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Syringe className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune vaccination enregistrée</p>
            </CardContent>
          </Card>
        ) : (
          vaccinations?.data?.map((vac) => {
            const statusInfo = getStatusBadge(vac.status);
            const StatusIcon = statusInfo.icon;
            const daysLeft = daysUntilDue(vac.next_due_date);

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
                        Admin. le {vac.date_administered} • Lot: {vac.batch_number} • Par {getDoctorName(vac.doctor_id)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Patient: {getPatientName(vac.patient_id)}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(vac.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${statusInfo.bg} ${statusInfo.text}`}>
                        <StatusIcon className="h-3 w-3" />
                        {statusInfo.label}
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
          }) || []
        )}
      </div>
    </div>
  );
}
