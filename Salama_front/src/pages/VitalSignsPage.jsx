import { useState } from 'react';
import { Plus, Trash2, TrendingUp, Heart, Thermometer, Zap } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';

export default function VitalSignsPage() {
  const { user } = useAuth();
  const [vitalSigns, setVitalSigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    consultationId: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    systolicBP: '',
    diastolicBP: '',
    heartRate: '',
    temperature: '',
    weight: '',
    height: '',
    spO2: '',
    glycemie: '',
    notes: ''
  });

  const calculateBMI = (weight, height) => {
    return (weight / (height / 100) ** 2).toFixed(1);
  };

  const handleSave = () => {
    try {
      const vitalSignData = {
        id: `VS${String(vitalSigns.length + 1).padStart(3, '0')}`,
        patient_id: formData.patientId,
        consultation_id: formData.consultationId || null,
        measurement_date: formData.date,
        measurement_time: formData.time,
        systolic_bp: parseFloat(formData.systolicBP),
        diastolic_bp: parseFloat(formData.diastolicBP),
        heart_rate: parseInt(formData.heartRate),
        temperature: parseFloat(formData.temperature),
        weight: parseFloat(formData.weight) || null,
        height: parseFloat(formData.height) || null,
        bmi: formData.weight && formData.height ? (formData.weight / Math.pow(formData.height / 100, 2)).toFixed(1) : null,
        sp_o2: parseInt(formData.spO2) || null,
        glycemie: parseFloat(formData.glycemie) || null,
        notes: formData.notes
      };

      setVitalSigns(prev => [...prev, vitalSignData]);
      toast.success('Signes vitaux enregistrés avec succès');
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement des signes vitaux');
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      consultationId: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      systolicBP: '',
      diastolicBP: '',
      heartRate: '',
      temperature: '',
      weight: '',
      height: '',
      spO2: '',
      glycemie: '',
      notes: ''
    });
  };

  const getStatusColor = (value, min, max) => {
    if (value < min || value > max) return 'text-red-600';
    return 'text-green-600';
  };

  const handleDelete = (id) => {
    try {
      setVitalSigns(prev => prev.filter(vs => vs.id !== id));
      toast.success('Signes vitaux supprimés avec succès');
    } catch (error) {
      toast.error('Erreur lors de la suppression des signes vitaux');
    }
  };

  const getPatientName = (id) => {
    const patient = patients?.find(p => p.id === id);
    return patient ? patient.name : 'Inconnu';
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement des signes vitaux...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des signes vitaux: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Signes Vitaux</h1>
          <p className="text-gray-500">Suivi des paramètres biométriques et médicaux.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Mesure
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Enregistrer les Signes Vitaux</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} className="border rounded p-2">
                  <option value="">Sélectionner un patient</option>
                  {patients?.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <Input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                  <Input type="time" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">Paramètres Cardiovasculaires</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600">Tension Systolique</label>
                    <Input type="number" value={formData.systolicBP} onChange={(e) => setFormData({...formData, systolicBP: e.target.value})} placeholder="mmHg" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600">Tension Diastolique</label>
                    <Input type="number" value={formData.diastolicBP} onChange={(e) => setFormData({...formData, diastolicBP: e.target.value})} placeholder="mmHg" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600">Fréquence Cardiaque</label>
                    <Input type="number" value={formData.heartRate} onChange={(e) => setFormData({...formData, heartRate: e.target.value})} placeholder="bpm" />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">Paramètres Respiratoires & Thermiques</h3>
                <div className="grid grid-cols-3 gap-3">
                  <Input type="number" step="0.1" value={formData.temperature} onChange={(e) => setFormData({...formData, temperature: e.target.value})} placeholder="Température (°C)" />
                  <Input type="number" value={formData.spO2} onChange={(e) => setFormData({...formData, spO2: e.target.value})} placeholder="SpO2 (%)" />
                  <Input type="number" value={formData.glycemie} onChange={(e) => setFormData({...formData, glycemie: e.target.value})} placeholder="Glycémie (mg/dL)" />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">Anthropométrie</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Input type="number" step="0.1" value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} placeholder="Poids (kg)" />
                  <Input type="number" value={formData.height} onChange={(e) => setFormData({...formData, height: e.target.value})} placeholder="Taille (cm)" />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Notes</label>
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
        {vitalSigns?.map((vs) => (
          <Card key={vs.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{getPatientName(vs.patient_id)}</CardTitle>
                  <div className="text-sm text-gray-500">{vs.measurement_date} à {vs.measurement_time}</div>
                </div>
                <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(vs.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Zap className="h-4 w-4 text-red-500" /> Tension
                  </div>
                  <div className={`text-lg font-bold ${getStatusColor(vs.systolic_bp, 90, 140)}`}>
                    {vs.systolic_bp}/{vs.diastolic_bp}
                  </div>
                  <div className="text-xs text-gray-500">mmHg</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Heart className="h-4 w-4 text-red-500" /> Cœur
                  </div>
                  <div className={`text-lg font-bold ${getStatusColor(vs.heart_rate, 60, 100)}`}>
                    {vs.heart_rate}
                  </div>
                  <div className="text-xs text-gray-500">bpm</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Thermometer className="h-4 w-4 text-orange-500" /> Temp
                  </div>
                  <div className={`text-lg font-bold ${getStatusColor(vs.temperature, 36.0, 37.5)}`}>
                    {vs.temperature}°C
                  </div>
                  <div className="text-xs text-gray-500">Température</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <TrendingUp className="h-4 w-4 text-blue-500" /> SpO2
                  </div>
                  <div className={`text-lg font-bold ${getStatusColor(vs.sp_o2, 95, 100)}`}>
                    {vs.sp_o2}%
                  </div>
                  <div className="text-xs text-gray-500">Saturation</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <TrendingUp className="h-4 w-4 text-purple-500" /> Glyc.
                  </div>
                  <div className={`text-lg font-bold ${getStatusColor(vs.glycemie, 70, 100)}`}>
                    {vs.glycemie || 'N/A'}
                  </div>
                  <div className="text-xs text-gray-500">mg/dL</div>
                </div>
              </div>
              {vs.bmi && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-blue-800">IMC: {vs.bmi} kg/m²</div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {vitalSigns?.length === 0 && (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Heart className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune mesure de signes vitaux enregistrée</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
