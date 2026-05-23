import { useState } from 'react';
import { Plus, Edit, Trash2, Calendar, Clock, User, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { useApp } from '../context/AppContext.jsx';

export function ConsultationModule() {
  const { patients } = useApp();
  const [consultations, setConsultations] = useState([
    {
      id: 'C001',
      patientId: 'P001',
      date: '2024-04-18',
      doctor: 'Dr. Mahefa',
      reason: 'Contrôle tensionnel',
      symptoms: 'Céphalées légères, légère fatigue',
      diagnosis: 'Hypertension bien contrôlée',
      treatment: 'Continuation lisinopril 10mg',
      notes: 'Patient stable. Suivi recommandé dans 3 mois',
      nextFollowUp: '2024-07-18'
    }
  ]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    patientId: 'P001',
    date: new Date().toISOString().split('T')[0],
    doctor: 'Dr. Mahefa',
    reason: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    nextFollowUp: ''
  });

  const handleSave = () => {
    if (editingId) {
      setConsultations(prev => prev.map(c => c.id === editingId ? { ...formData, id: editingId } : c));
      setEditingId(null);
    } else {
      const newId = `C${consultations.length + 1}`;
      setConsultations(prev => [...prev, { ...formData, id: newId }]);
    }
    setFormData({
      patientId: 'P001',
      date: new Date().toISOString().split('T')[0],
      doctor: 'Dr. Mahefa',
      reason: '',
      symptoms: '',
      diagnosis: '',
      treatment: '',
      notes: '',
      nextFollowUp: ''
    });
    setIsDialogOpen(false);
  };

  const handleEdit = (consultation) => {
    setFormData(consultation);
    setEditingId(consultation.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id) => {
    setConsultations(prev => prev.filter(c => c.id !== id));
  };

  const getPatientName = (id) => {
    const p = patients.find(p => p.id === id);
    return p ? `${p.firstName} ${p.lastName}` : 'Inconnu';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Consultations Médicales</h1>
          <p className="text-gray-500">Gérez les consultations et dossiers médicaux des patients.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-teal-600 hover:bg-teal-700"
              onClick={() => {
                setEditingId(null);
                setFormData({
                  patientId: 'P001',
                  date: new Date().toISOString().split('T')[0],
                  doctor: 'Dr. Mahefa',
                  reason: '',
                  symptoms: '',
                  diagnosis: '',
                  treatment: '',
                  notes: '',
                  nextFollowUp: ''
                });
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Consultation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Modifier' : 'Nouvelle'} Consultation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Date</label>
                  <Input 
                    type="date" 
                    value={formData.date} 
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Médecin</label>
                  <Input 
                    value={formData.doctor} 
                    onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Raison de la consultation</label>
                <Input 
                  value={formData.reason} 
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  placeholder="ex: Contrôle tensionnel"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Symptômes</label>
                <textarea 
                  className="w-full p-2 border rounded-lg text-sm"
                  rows="3"
                  value={formData.symptoms}
                  onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
                  placeholder="Décrire les symptômes observés"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Diagnostic</label>
                <textarea 
                  className="w-full p-2 border rounded-lg text-sm"
                  rows="3"
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                  placeholder="Diagnostic établi"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Traitement - Prescription</label>
                <textarea 
                  className="w-full p-2 border rounded-lg text-sm"
                  rows="2"
                  value={formData.treatment}
                  onChange={(e) => setFormData({...formData, treatment: e.target.value})}
                  placeholder="Traitement prescrit"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Notes additionnelles</label>
                <textarea 
                  className="w-full p-2 border rounded-lg text-sm"
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Prochain suivi</label>
                <Input 
                  type="date" 
                  value={formData.nextFollowUp} 
                  onChange={(e) => setFormData({...formData, nextFollowUp: e.target.value})}
                />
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
        {consultations.map((consultation) => (
          <Card key={consultation.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4 flex-1">
                  <Stethoscope className="h-6 w-6 text-teal-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{consultation.reason}</CardTitle>
                      <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full">
                        {consultation.id}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {consultation.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {consultation.doctor}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleEdit(consultation)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-red-600"
                    onClick={() => handleDelete(consultation.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Symptômes</p>
                  <p className="text-sm text-gray-900">{consultation.symptoms}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Diagnostic</p>
                  <p className="text-sm text-gray-900">{consultation.diagnosis}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Traitement</p>
                <p className="text-sm text-gray-900">{consultation.treatment}</p>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-600">Notes</p>
                  <p className="text-sm text-gray-900">{consultation.notes}</p>
                </div>
                {consultation.nextFollowUp && (
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-600">Prochain suivi</p>
                    <p className="text-sm font-semibold text-teal-600">{consultation.nextFollowUp}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
