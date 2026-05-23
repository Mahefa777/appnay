import { useState } from 'react';
import { Plus, Edit, Trash2, Pill, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
// import { usePrescriptions, usePatients, useDoctors, useApi } from '../hooks/useApi.js';
// import { apiService } from '../services/api.js';
import { toast } from 'sonner';

export function PrescriptionModule() {
  const { patients, doctors } = useApp();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    patientId: 'P001',
    patientName: '',
    consultationId: 'C001',
    date: new Date().toISOString().split('T')[0],
    doctor: 'Dr. Mahefa',
    medications: [{ name: '', dosage: '', frequency: '', duration: '', note: '' }],
    status: 'active'
  });

  const handleAddMedication = () => {
    setFormData({
      ...formData,
      medications: [...formData.medications, { name: '', dosage: '', frequency: '', duration: '', note: '' }]
    });
  };

  const handleUpdateMedication = (index, field, value) => {
    const newMeds = [...formData.medications];
    newMeds[index][field] = value;
    setFormData({...formData, medications: newMeds});
  };

  const handleRemoveMedication = (index) => {
    setFormData({
      ...formData,
      medications: formData.medications.filter((_, i) => i !== index)
    });
  };

  const handleSave = () => {
    try {
      const prescriptionData = {
        id: editingId || `PR${String(prescriptions.length + 1).padStart(3, '0')}`,
        patient_id: formData.patientId,
        consultation_id: formData.consultationId || null,
        doctor_id: formData.doctorId,
        date: formData.date,
        medications: formData.medications.map(med => ({
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          duration: med.duration,
          note: med.note
        })),
        status: formData.status
      };

      if (editingId) {
        setPrescriptions(prev => prev.map(p => p.id === editingId ? prescriptionData : p));
        toast.success('Ordonnance mise à jour avec succès');
      } else {
        setPrescriptions(prev => [...prev, prescriptionData]);
        toast.success('Ordonnance créée avec succès');
      }
      
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de l\'ordonnance');
    }
  };

  const handleDelete = (id) => {
    try {
      setPrescriptions(prev => prev.filter(p => p.id !== id));
      toast.success('Ordonnance supprimée avec succès');
    } catch (error) {
      toast.error('Erreur lors de la suppression de l\'ordonnance');
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      consultationId: '',
      date: new Date().toISOString().split('T')[0],
      diagnosis: '',
      medications: [{ name: '', dosage: '', frequency: '', duration: '', note: '' }],
      notes: '',
      status: 'active'
    });
  };

  const handleEdit = (prescription) => {
    setFormData({
      patientId: prescription.patient_id,
      doctorId: prescription.doctor_id,
      consultationId: prescription.consultation_id,
      date: prescription.prescription_date,
      diagnosis: prescription.diagnosis || '',
      medications: prescription.medications || [],
      notes: prescription.notes || '',
      status: prescription.status
    });
    setEditingId(prescription.id);
    setIsDialogOpen(true);
  };

  
  const getPatientName = (id) => {
    const patient = patients?.find(p => p.id === id);
    return patient ? patient.name : 'Inconnu';
  };

  const getDoctorName = (id) => {
    const doctor = doctors?.find(d => d.id === id);
    return doctor ? doctor.name : 'Inconnu';
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement des prescriptions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des prescriptions: {error}</p>
          <Button onClick={refreshPrescriptions} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prescriptions Médicales</h1>
          <p className="text-gray-500">Gestion des ordonnances et traitements.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Prescription
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Modifier' : 'Nouvelle'} Prescription</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-3 gap-4">
                <Input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} placeholder="Date" />
                <Input value={formData.doctor} onChange={(e) => setFormData({...formData, doctor: e.target.value})} placeholder="Médecin" />
                <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="border rounded p-2">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Médicaments</h3>
                  <Button size="sm" variant="outline" onClick={handleAddMedication}>+ Ajouter</Button>
                </div>
                {formData.medications.map((med, idx) => (
                  <div key={idx} className="border rounded-lg p-3 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <Input value={med.name} onChangeCapture={(e) => handleUpdateMedication(idx, 'name', e.target.value)} placeholder="Médicament" />
                      <Input value={med.dosage} onChange={(e) => handleUpdateMedication(idx, 'dosage', e.target.value)} placeholder="Dosage (ex: 10mg)" />
                      <Input value={med.frequency} onChange={(e) => handleUpdateMedication(idx, 'frequency', e.target.value)} placeholder="Fréquence" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Input value={med.duration} onChange={(e) => handleUpdateMedication(idx, 'duration', e.target.value)} placeholder="Durée" />
                      <Input value={med.note} onChange={(e) => handleUpdateMedication(idx, 'note', e.target.value)} placeholder="Notes" />
                      <Button size="sm" variant="destructive" onClick={() => handleRemoveMedication(idx)}>Supprimer</Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Enregistrer</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {prescriptions?.map((prescription) => (
          <Card key={prescription.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4 flex-1">
                  <Pill className="h-6 w-6 text-teal-600" />
                  <div>
                    <CardTitle className="text-lg">{getPatientName(prescription.patient_id)}</CardTitle>
                    <div className="flex gap-4 text-sm text-gray-500 mt-1">
                      <span>{prescription.prescription_date}</span>
                      <span>{getDoctorName(prescription.doctor_id)}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${prescription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {prescription.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm"><Printer className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(prescription)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(prescription.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {prescription.medications.map((med, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-lg text-sm">
                    <div className="font-medium">{med.name} - {med.dosage}</div>
                    <div className="text-gray-600">{med.frequency} pendant {med.duration}</div>
                    {med.note && <div className="text-gray-500 italic">Note: {med.note}</div>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
