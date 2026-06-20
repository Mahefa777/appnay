import { useState } from 'react';
import { Plus, Edit, Trash2, Pill, Printer } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import Autocomplete from '../components/ui/Autocomplete.jsx';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';
import apiService from '../services/apiService.js';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    consultationId: '',
    date: new Date().toISOString().split('T')[0],
    diagnosis: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '', note: '' }],
    notes: '',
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
        prescription_date: formData.date,
        diagnosis: formData.diagnosis,
        medications: formData.medications,
        notes: formData.notes,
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
      medications: prescription.medications || [{ name: '', dosage: '', frequency: '', duration: '', note: '' }],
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
                <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} className="border rounded p-2">
                  <option value="">Sélectionner un patient</option>
                  {patients?.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
                <select value={formData.doctorId} onChange={(e) => setFormData({...formData, doctorId: e.target.value})} className="border rounded p-2">
                  <option value="">Sélectionner un médecin</option>
                  {doctors?.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Diagnostic</label>
                <Input value={formData.diagnosis} onChange={(e) => setFormData({...formData, diagnosis: e.target.value})} placeholder="Diagnostic principal" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Médicaments</h3>
                  <Button size="sm" variant="outline" onClick={handleAddMedication}>+ Ajouter</Button>
                </div>
                  {formData.medications.map((med, idx) => (
                    <div key={idx} className="border rounded-lg p-3 space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <Autocomplete
                          value={med.name}
                          onChange={(value) => {
                            const name = typeof value === 'object' ? (value.nom || value.name || '') : value;
                            handleUpdateMedication(idx, 'name', name);
                            if (typeof value === 'object' && value) {
                              handleUpdateMedication(idx, '_medicineData', value);
                            }
                          }}
                          onSearch={async (query) => {
                            if (!query || !query.trim()) return [];
                            const response = await apiService.getMedicines({ search: query.trim(), per_page: 50 });
                            if (!response.success) return [];
                            const data = Array.isArray(response.data) ? response.data : response.data?.data || [];
                            return data.map((m) => ({ ...m, nom: m.nom || m.name || '', id: m.id }));
                          }}
                          placeholder="Médicament"
                          displayField="nom"
                          valueField="id"
                          renderSuggestion={(s) => (
                            <div className="flex flex-col">
                              <span className="font-medium">{s.nom}</span>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className={cn(
                                  'text-xs font-medium px-1.5 py-0.5 rounded',
                                  (s.quantite ?? s.stock_quantity ?? 0) <= 0
                                    ? 'bg-red-100 text-red-700'
                                    : (s.quantite ?? s.stock_quantity ?? 0) <= (s.seuil_alerte ?? s.min_stock_level ?? 0)
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-green-100 text-green-700'
                                )}>
                                  Stock: {s.quantite ?? s.stock_quantity ?? 0}
                                </span>
                              </div>
                            </div>
                          )}
                        />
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

              <div>
                <label className="text-sm font-medium">Notes</label>
                <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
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
                {prescription.medications?.map((med, idx) => (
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
        {prescriptions?.length === 0 && (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Pill className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune prescription enregistrée</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
