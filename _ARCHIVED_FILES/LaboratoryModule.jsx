import { useState } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { useLaboratoryTests, usePatients, useDoctors, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { toast } from 'sonner';

export function LaboratoryModule() {
  const { data: labResults, loading, error, execute: refreshLabResults } = useLaboratoryTests();
  const { data: patients } = usePatients();
  const { data: doctors } = useDoctors();
  const { execute: createLabTest } = useApi(apiService.laboratoryTests.create);
  const { execute: updateLabTest } = useApi(apiService.laboratoryTests.update);
  const { execute: deleteLabTest } = useApi(apiService.laboratoryTests.delete);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: 'P001',
    patientName: 'Jean Rakoto',
    testType: 'Hématologie Complète',
    requestDate: new Date().toISOString().split('T')[0],
    completionDate: new Date().toISOString().split('T')[0],
    doctorOrder: '',
    notes: ''
  });

  const testCategories = {
    'Hématologie Complète': ['Hémoglobine', 'Hématocrite', 'VGM', 'Globules Blancs', 'Neutrophiles'],
    'Chimie du Sang': ['Glucose Jeûne', 'Créatinine', 'Urée', 'Sodium', 'Potassium'],
    'Sérologie': ['VIH', 'Hépatite B', 'Hépatite C', 'Syphilis'],
    'Lipidique': ['Cholestérol Total', 'HDL', 'LDL', 'Triglycérides']
  };

  const handleSave = async () => {
    try {
      const labTestData = {
        patient_id: formData.patientId,
        doctor_id: formData.doctorId,
        consultation_id: formData.consultationId || null,
        test_type: formData.testType,
        request_date: formData.requestDate,
        completion_date: formData.completionDate,
        results: [],
        status: 'pending',
        notes: formData.notes
      };

      await createLabTest(labTestData);
      toast.success('Demande de test de laboratoire enregistrée avec succès');
      refreshLabResults();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement de la demande de test');
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      consultationId: '',
      testType: '',
      requestDate: new Date().toISOString().split('T')[0],
      completionDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  const handleDelete = async (id) => {
    try {
      await deleteLabTest(id);
      toast.success('Test de laboratoire supprimé avec succès');
      refreshLabResults();
    } catch (error) {
      toast.error('Erreur lors de la suppression du test de laboratoire');
    }
  };

  const getStatus = (value, minNormal, maxNormal) => {
    if (value < minNormal || value > maxNormal) return 'abnormal';
    return 'normal';
  };

  const daysToResult = (requestDate, completionDate) => {
    const start = new Date(requestDate);
    const end = new Date(completionDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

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
          <p className="mt-2 text-gray-500">Chargement des résultats de laboratoire...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des résultats: {error}</p>
          <Button onClick={refreshLabResults} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Résultats Laboratoire</h1>
          <p className="text-gray-500">Gestion des résultats d'examen et analyses biologiques.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Demande
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Enregistrer une Demande de Test</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <Input type="text" value={formData.patientName} placeholder="Nom du Patient" />
                <Input type="text" value={formData.patientId} placeholder="ID Patient" />
              </div>

              <div>
                <label className="text-sm font-medium">Type de Test</label>
                <Select value={formData.testType} onValueChange={(val) => setFormData({...formData, testType: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hématologie Complète">Hématologie Complète</SelectItem>
                    <SelectItem value="Chimie du Sang">Chimie du Sang</SelectItem>
                    <SelectItem value="Sérologie">Sérologie</SelectItem>
                    <SelectItem value="Lipidique">Profil Lipidique</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Date de Demande</label>
                  <Input type="date" value={formData.requestDate} onChange={(e) => setFormData({...formData, requestDate: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium">Date de Résultat</label>
                  <Input type="date" value={formData.completionDate} onChange={(e) => setFormData({...formData, completionDate: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Médecin Ordonnateur</label>
                <Input type="text" value={formData.doctorOrder} onChange={(e) => setFormData({...formData, doctorOrder: e.target.value})} placeholder="Dr. Nom Prénom" />
              </div>

              <div>
                <label className="text-sm font-medium">Notes Cliniques</label>
                <textarea className="w-full p-2 border rounded-lg text-sm" rows="3" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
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
        {labResults?.data?.map((result) => (
          <Card key={result.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CardTitle>{result.test_type}</CardTitle>
                    <span className="text-sm text-gray-500">({getPatientName(result.patient_id)})</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span>Demande: {result.request_date}</span>
                    <span>Résultat: {result.completion_date}</span>
                    <span className="text-blue-600 font-medium">Délai: {daysToResult(result.request_date, result.completion_date)} jour(s)</span>
                  </div>
                  {result.doctor_id && <div className="text-sm text-gray-600 mt-1">👨‍⚕️ {getDoctorName(result.doctor_id)}</div>}
                </div>
                <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(result.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {result.results && result.results.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid gap-3">
                    {result.results.map((test, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{test.name}</div>
                          <div className="text-xs text-gray-500">
                            Normal: {test.min_normal} - {test.max_normal} {test.unit}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">
                            {test.value} {test.unit}
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {test.status === 'normal' ? (
                              <>
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <span className="text-xs text-green-600">Normal</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-4 w-4 text-red-600" />
                                <span className="text-xs text-red-600">Anormal</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {result.notes && <div className="mt-3 p-3 bg-blue-50 text-sm text-gray-700 rounded flex gap-2">
                    <FileText className="h-4 w-4 mt-0.5 flex-shrink-0 text-blue-600" />
                    {result.notes}
                  </div>}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Demande enregistrée, résultats en attente...</p>
                </div>
              )}
            </CardContent>
          </Card>
        )) || []}
      </div>
    </div>
  );
}
