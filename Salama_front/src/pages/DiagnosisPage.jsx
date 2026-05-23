import { useState } from 'react';
import { Plus, Edit, Trash2, Stethoscope, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';

const icdCodes = {
  'I10': 'Hypertension essentielle (primaire)',
  'I11': 'Hypertension cardiaque',
  'I12': 'Hypertension rénale',
  'I20': 'Angine de poitrine',
  'I21': 'Infarctus aigu du myocarde',
  'I25': 'Maladie coronarienne chronique',
  'I50': 'Insuffisance cardiaque',
  'J00': 'Nasopharyngite aiguë (rhume)',
  'J02': 'Pharyngite aiguë',
  'J03': 'Amygdalite aiguë',
  'J04': 'Laryngite et trachéite aiguës',
  'J06': 'Infections des voies respiratoires supérieures',
  'J10': 'Grippe due au virus de la grippe identifié',
  'J11': 'Grippe due à un virus non identifié',
  'J12': 'Pneumonie virale',
  'J13': 'Pneumonie due à Streptococcus pneumoniae',
  'J14': 'Pneumonie due à Haemophilus influenzae',
  'J15': 'Pneumonie bactérienne',
  'J18': 'Pneumonie sans précision',
  'J20': 'Bronchite aiguë',
  'J21': 'Bronchiolite aiguë',
  'J22': 'Infection aiguë des voies respiratoires inférieures',
  'J45': 'Asthme',
  'E10': 'Diabète sucré de type 1',
  'E11': 'Diabète sucré de type 2',
  'E14': 'Diabète sucré sans précision',
  'N18': 'Insuffisance rénale chronique',
  'N20': 'Calcul rénal',
  'N30': 'Cystite',
  'N40': 'Hyperplasie de la prostate',
  'K21': 'Reflux gastro-œsophagien',
  'K25': 'Ulcère gastrique',
  'K26': 'Ulcère duodénal',
  'K29': 'Gastrite et duodénite',
  'K30': 'Dyspepsie',
  'M10': 'Goutte',
  'M15': 'Arthrose',
  'M20': 'Arthropathie',
  'M54': 'Dorsalgie',
  'M79': 'Douleurs musculo-squelettiques'
};

export default function DiagnosisPage() {
  const { user } = useAuth();
  const [diagnoses, setDiagnoses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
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

  const handleSave = () => {
    try {
      const diagnosisData = {
        id: `D${String(diagnoses.length + 1).padStart(3, '0')}`,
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

      setDiagnoses(prev => [...prev, diagnosisData]);
      toast.success('Diagnostic créé avec succès');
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

  const handleDelete = (id) => {
    try {
      setDiagnoses(prev => prev.filter(d => d.id !== id));
      toast.success('Diagnostic supprimé avec succès');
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
                <select value={formData.patientId} onChange={(val) => setFormData({...formData, patientId: val.target.value})} className="border rounded p-2">
                  <option value="">Sélectionner un patient</option>
                  {patients?.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name}
                    </option>
                  ))}
                </select>
                <select value={formData.doctorId} onChange={(val) => setFormData({...formData, doctorId: val.target.value})} className="border rounded p-2">
                  <option value="">Sélectionner un médecin</option>
                  {doctors?.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Code ICD-10</label>
                <select value={formData.icdCode} onChange={(val) => {
                  setFormData({
                    ...formData,
                    icdCode: val.target.value,
                    icdDescription: icdCodes[val.target.value]
                  });
                }} className="w-full border rounded p-2">
                  <option value="">Sélectionner un code</option>
                  {Object.entries(icdCodes).map(([code, desc]) => (
                    <option key={code} value={code}>
                      {code} - {desc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Description du Diagnostic</label>
                <Input type="text" value={formData.diagnosis} onChange={(e) => setFormData({...formData, diagnosis: e.target.value})} placeholder="Ex: Hypertension essentielle non contrôlée" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Sévérité</label>
                  <select value={formData.severity} onChange={(e) => setFormData({...formData, severity: e.target.value})} className="w-full border rounded p-2">
                    <option value="légère">Légère</option>
                    <option value="modérée">Modérée</option>
                    <option value="sévère">Sévère</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Statut</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full border rounded p-2">
                    <option value="actif">Actif</option>
                    <option value="inactif">Inactif</option>
                    <option value="résolu">Résolu</option>
                  </select>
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
        {diagnoses?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Stethoscope className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucun diagnostic enregistré</p>
            </CardContent>
          </Card>
        ) : (
          diagnoses?.map((diagnosis) => (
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
