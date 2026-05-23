import { useState } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { useDiagnoses, usePatients, useDoctors, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { toast } from 'sonner';

export function DiagnosisModule() {
  const { data: diagnoses, loading, error, execute: refreshDiagnoses } = useDiagnoses();
  const { data: patients } = usePatients();
  const { data: doctors } = useDoctors();
  const { execute: createDiagnosis } = useApi(apiService.diagnoses.create);
  const { execute: updateDiagnosis } = useApi(apiService.diagnoses.update);
  const { execute: deleteDiagnosis } = useApi(apiService.diagnoses.delete);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    consultationId: '',
    icdCode: '',
    icdDescription: '',
    diagnosis: '',
    severity: 'légère',
    status: 'actif',
    dateOnset: new Date().toISOString().split('T')[0],
    dateResolved: '',
    notes: '',
    primaryDiagnosis: false
  });

  const icdCodes = {
    'I10': 'Hypertension Essentielle (Primaire)',
    'I11': 'Hypertension Secondaire à une Maladie Rénale',
    'E11.9': 'Diabète Sucré de Type 2 sans complications',
    'E10.9': 'Diabète Sucré de Type 1 sans complications',
    'J44.9': 'Maladie Pulmonaire Obstructive Chronique',
    'I25.9': 'Cardiopathie Ischémique Chronique',
    'F32': 'Trouble Dépressif',
    'M79.3': 'Pancréatite',
    'J06.9': 'Infection Aiguë des Voies Respiratoires',
    'K21': 'Reflux Gastro-œsophagien'
  };

  const handleSave = async () => {
    try {
      const diagnosisData = {
        patient_id: formData.patientId,
        doctor_id: formData.doctorId,
        consultation_id: formData.consultationId || null,
        icd_code: formData.icdCode,
        icd_description: formData.icdDescription,
        diagnosis: formData.diagnosis,
        severity: formData.severity,
        status: formData.status,
        date_onset: formData.dateOnset,
        date_resolved: formData.status === 'résolu' ? formData.dateResolved : null,
        notes: formData.notes,
        primary_diagnosis: formData.primaryDiagnosis
      };

      if (formData.id) {
        await updateDiagnosis(formData.id, diagnosisData);
        toast.success('Diagnostic mis à jour avec succès');
      } else {
        await createDiagnosis(diagnosisData);
        toast.success('Diagnostic créé avec succès');
      }
      
      refreshDiagnoses();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde du diagnostic');
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      consultationId: '',
      icdCode: '',
      icdDescription: '',
      diagnosis: '',
      severity: 'légère',
      status: 'actif',
      dateOnset: new Date().toISOString().split('T')[0],
      dateResolved: '',
      notes: '',
      primaryDiagnosis: false
    });
  };

  const handleDelete = async (id) => {
    try {
      await deleteDiagnosis(id);
      toast.success('Diagnostic supprimé avec succès');
      refreshDiagnoses();
    } catch (error) {
      toast.error('Erreur lors de la suppression du diagnostic');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'légère':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'modérée':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'sévère':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'actif') {
      return <AlertCircle className="h-5 w-5 text-red-600" />;
    } else if (status === 'résolu') {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    }
    return null;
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
          <p className="mt-2 text-gray-500">Chargement des diagnostics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des diagnostics: {error}</p>
          <Button onClick={refreshDiagnoses} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Diagnostic</h1>
          <p className="text-gray-500">Gestion des diagnostics (Code ICD-10) et antécédents médicaux.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Nouveau Diagnostic
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Enregistrer un Diagnostic</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <Input type="text" value={formData.patientName} placeholder="Nom du Patient" readOnly className="bg-gray-50" />
                <Input type="text" value={formData.patientId} placeholder="ID Patient" readOnly className="bg-gray-50" />
              </div>

              <div>
                <label className="text-sm font-medium">Code ICD-10</label>
                <Select value={formData.icdCode} onValueChange={(val) => {
                  setFormData({
                    ...formData,
                    icdCode: val,
                    icdDescription: icdCodes[val]
                  });
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un code" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(icdCodes).map(([code, desc]) => (
                      <SelectItem key={code} value={code}>
                        {code} - {desc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Description du Diagnostic</label>
                <Input type="text" value={formData.diagnosis} onChange={(e) => setFormData({...formData, diagnosis: e.target.value})} placeholder="Ex: Hypertension essentielle non contrôlée" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Sévérité</label>
                  <Select value={formData.severity} onValueChange={(val) => setFormData({...formData, severity: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="légère">Légère</SelectItem>
                      <SelectItem value="modérée">Modérée</SelectItem>
                      <SelectItem value="sévère">Sévère</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Statut</label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="actif">Actif</SelectItem>
                      <SelectItem value="inactif">Inactif</SelectItem>
                      <SelectItem value="résolu">Résolu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Date de Diagnostic</label>
                  <Input type="date" value={formData.dateOnset} onChange={(e) => setFormData({...formData, dateOnset: e.target.value})} />
                </div>
                {formData.status === 'résolu' && (
                  <div>
                    <label className="text-sm font-medium">Date de Résolution</label>
                    <Input type="date" value={formData.dateResolved} onChange={(e) => setFormData({...formData, dateResolved: e.target.value})} />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="primary" 
                  checked={formData.primaryDiagnosis}
                  onChange={(e) => setFormData({...formData, primaryDiagnosis: e.target.checked})}
                  className="rounded"
                />
                <label htmlFor="primary" className="text-sm font-medium">Diagnostic principal</label>
              </div>

              <div>
                <label className="text-sm font-medium">Notes Cliniques</label>
                <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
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
        {diagnoses?.data?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Stethoscope className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucun diagnostic enregistré</p>
            </CardContent>
          </Card>
        ) : (
          diagnoses?.data?.map((diagnosis) => (
            <Card key={diagnosis.id} className={diagnosis.primary_diagnosis ? 'border-2 border-teal-200 bg-teal-50' : ''}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(diagnosis.status)}
                      <CardTitle>{diagnosis.diagnosis}</CardTitle>
                      {diagnosis.primary_diagnosis && <span className="text-xs bg-teal-200 text-teal-800 px-2 py-1 rounded">Principal</span>}
                    </div>
                    <div className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded">{diagnosis.icd_code}</span>
                      <span>{diagnosis.icd_description}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Patient: {getPatientName(diagnosis.patient_id)} | Médecin: {getDoctorName(diagnosis.doctor_id)}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(diagnosis.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-gray-600">Sévérité</div>
                    <div className={`text-sm font-semibold px-2 py-1 rounded capitalize border ${getSeverityColor(diagnosis.severity)}`}>
                      {diagnosis.severity}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Statut</div>
                    <div className={`text-sm font-semibold px-2 py-1 rounded capitalize ${diagnosis.status === 'actif' ? 'bg-red-100 text-red-800' : diagnosis.status === 'résolu' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {diagnosis.status}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Date Diagnostic</div>
                    <div className="text-sm font-medium">{diagnosis.date_onset}</div>
                  </div>
                  {diagnosis.date_resolved && (
                    <div>
                      <div className="text-xs text-gray-600">Date Résolution</div>
                      <div className="text-sm font-medium">{diagnosis.date_resolved}</div>
                    </div>
                  )}
                </div>

                {diagnosis.notes && (
                  <div className="p-3 bg-blue-50 text-sm text-gray-700 rounded">
                    📝 {diagnosis.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          )) || []
        )}
      </div>
    </div>
  );
}
