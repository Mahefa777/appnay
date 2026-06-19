import { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  FileText, 
  Heart, 
  Stethoscope, 
  Pill, 
  TestTube, 
  Activity,
  Plus,
  Edit,
  Trash2,
  Save,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card.jsx';
import { Badge } from './ui/Badge.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/Tabs.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { toast } from 'sonner';
import { apiService } from '../services/api.js';
import { doctorService } from '../services/doctorService.js';

export default function AdvancedConsultationModal({ 
  isOpen, 
  onClose, 
  consultation = null, 
  patientId = null,
  onSave 
}) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [doctors, setDoctors] = useState([]);
  const [patient, setPatient] = useState(null);
  
  const [formData, setFormData] = useState({
    patient_id: patientId || '',
    doctor_id: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    motif: '',
    symptoms: '',
    temperature: '',
    blood_pressure: '',
    heart_rate: '',
    weight: '',
    height: '',
    oxygen_saturation: '',
    glycemie: '',
    diagnosis: '',
    treatment: '',
    prescriptions: [],
    laboratory_tests: [],
    notes: '',
    follow_up_date: '',
    follow_up_notes: '',
    payment_status: 'pending',
    consultation_fee: '',
    status: 'completed'
  });

  // Charger les données nécessaires
  useEffect(() => {
    if (isOpen) {
      loadDoctors();
      if (patientId && !consultation) {
        loadPatient();
      }
      if (consultation) {
        setFormData({
          ...formData,
          ...consultation,
          date: consultation.date || new Date().toISOString().split('T')[0],
          time: consultation.time || new Date().toTimeString().slice(0, 5)
        });
      }
    }
  }, [isOpen, consultation, patientId]);

  const loadDoctors = async () => {
    try {
      const response = await doctorService.getDoctors();
      setDoctors(response.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des médecins:', error);
    }
  };

  const loadPatient = async () => {
    try {
      const response = await apiService.getPatient(patientId);
      setPatient(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement du patient:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.doctor_id || !formData.date) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      let response;
      if (consultation) {
        response = await apiService.updateConsultation(consultation.id, formData);
        toast.success('Consultation mise à jour avec succès');
      } else {
        response = await apiService.createConsultation(formData);
        toast.success('Consultation créée avec succès');
      }
      
      if (onSave) {
        onSave(response.data);
      }
      
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      toast.error('Erreur lors de la sauvegarde de la consultation');
    } finally {
      setLoading(false);
    }
  };

  const addPrescription = () => {
    setFormData(prev => ({
      ...prev,
      prescriptions: [...prev.prescriptions, {
        medication: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: ''
      }]
    }));
  };

  const updatePrescription = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      prescriptions: prev.prescriptions.map((prescription, i) => 
        i === index ? { ...prescription, [field]: value } : prescription
      )
    }));
  };

  const removePrescription = (index) => {
    setFormData(prev => ({
      ...prev,
      prescriptions: prev.prescriptions.filter((_, i) => i !== index)
    }));
  };

  const addLaboratoryTest = () => {
    setFormData(prev => ({
      ...prev,
      laboratory_tests: [...prev.laboratory_tests, {
        test_type: '',
        urgency: 'normal',
        notes: ''
      }]
    }));
  };

  const updateLaboratoryTest = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      laboratory_tests: prev.laboratory_tests.map((test, i) => 
        i === index ? { ...test, [field]: value } : test
      )
    }));
  };

  const removeLaboratoryTest = (index) => {
    setFormData(prev => ({
      ...prev,
      laboratory_tests: prev.laboratory_tests.filter((_, i) => i !== index)
    }));
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { color: 'bg-green-100 text-green-800', label: 'Terminée' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'En cours' },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Annulée' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getPaymentBadge = (status) => {
    const statusConfig = {
      paid: { color: 'bg-green-100 text-green-800', label: 'Payée' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'En attente' },
      unpaid: { color: 'bg-red-100 text-red-800', label: 'Impayée' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            {consultation ? 'Modifier' : 'Nouvelle'} Consultation
            {getStatusBadge(formData.status)}
            {getPaymentBadge(formData.payment_status)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informations patient */}
          {patient && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">{patient.name || `${patient.nom} ${patient.prenom}`}</div>
                    <div className="text-sm text-gray-600">
                      {patient.phone || patient.telephone} • {patient.email}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Informations</TabsTrigger>
              <TabsTrigger value="vitals">Signes vitaux</TabsTrigger>
              <TabsTrigger value="medical">Examen</TabsTrigger>
              <TabsTrigger value="treatment">Traitement</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="doctor_id">Médecin *</Label>
                  <Select value={formData.doctor_id} onValueChange={(value) => handleInputChange('doctor_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un médecin" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map(doctor => (
                        <SelectItem key={doctor.id} value={doctor.id.toString()}>
                          {doctor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="time">Heure *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => handleInputChange('time', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="motif">Motif de consultation</Label>
                  <Input
                    id="motif"
                    value={formData.motif}
                    onChange={(e) => handleInputChange('motif', e.target.value)}
                    placeholder="Motif principal"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="symptoms">Symptômes</Label>
                <Textarea
                  id="symptoms"
                  value={formData.symptoms}
                  onChange={(e) => handleInputChange('symptoms', e.target.value)}
                  placeholder="Décrire les symptômes du patient..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Statut</Label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completed">Terminée</SelectItem>
                      <SelectItem value="pending">En cours</SelectItem>
                      <SelectItem value="cancelled">Annulée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="payment_status">Statut paiement</Label>
                  <Select value={formData.payment_status} onValueChange={(value) => handleInputChange('payment_status', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paid">Payée</SelectItem>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="unpaid">Impayée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="consultation_fee">Honoraires (Ar)</Label>
                  <Input
                    id="consultation_fee"
                    type="number"
                    value={formData.consultation_fee}
                    onChange={(e) => handleInputChange('consultation_fee', e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div>
                  <Label htmlFor="follow_up_date">Date de suivi</Label>
                  <Input
                    id="follow_up_date"
                    type="date"
                    value={formData.follow_up_date}
                    onChange={(e) => handleInputChange('follow_up_date', e.target.value)}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="vitals" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="temperature">Température (°C)</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    value={formData.temperature}
                    onChange={(e) => handleInputChange('temperature', e.target.value)}
                    placeholder="37.0"
                  />
                </div>

                <div>
                  <Label htmlFor="blood_pressure">Pression artérielle</Label>
                  <Input
                    id="blood_pressure"
                    value={formData.blood_pressure}
                    onChange={(e) => handleInputChange('blood_pressure', e.target.value)}
                    placeholder="120/80"
                  />
                </div>

                <div>
                  <Label htmlFor="heart_rate">Fréquence cardiaque</Label>
                  <Input
                    id="heart_rate"
                    type="number"
                    value={formData.heart_rate}
                    onChange={(e) => handleInputChange('heart_rate', e.target.value)}
                    placeholder="70"
                  />
                </div>

                <div>
                  <Label htmlFor="weight">Poids (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => handleInputChange('weight', e.target.value)}
                    placeholder="70.0"
                  />
                </div>

                <div>
                  <Label htmlFor="height">Taille (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => handleInputChange('height', e.target.value)}
                    placeholder="170"
                  />
                </div>

                <div>
                  <Label htmlFor="oxygen_saturation">Saturation O₂ (%)</Label>
                  <Input
                    id="oxygen_saturation"
                    type="number"
                    value={formData.oxygen_saturation}
                    onChange={(e) => handleInputChange('oxygen_saturation', e.target.value)}
                    placeholder="98"
                  />
                </div>

                <div>
                  <Label htmlFor="glycemie">Glycémie (mg/dL)</Label>
                  <Input
                    id="glycemie"
                    type="number"
                    value={formData.glycemie}
                    onChange={(e) => handleInputChange('glycemie', e.target.value)}
                    placeholder="100"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="medical" className="space-y-4">
              <div>
                <Label htmlFor="diagnosis">Diagnostic</Label>
                <Textarea
                  id="diagnosis"
                  value={formData.diagnosis}
                  onChange={(e) => handleInputChange('diagnosis', e.target.value)}
                  placeholder="Diagnostic principal..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="notes">Notes cliniques</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Observations et notes du médecin..."
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="follow_up_notes">Notes de suivi</Label>
                <Textarea
                  id="follow_up_notes"
                  value={formData.follow_up_notes}
                  onChange={(e) => handleInputChange('follow_up_notes', e.target.value)}
                  placeholder="Instructions pour le suivi..."
                  rows={2}
                />
              </div>
            </TabsContent>

            <TabsContent value="treatment" className="space-y-6">
              {/* Prescriptions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-lg font-medium">Prescriptions</Label>
                  <Button variant="outline" size="sm" onClick={addPrescription}>
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {formData.prescriptions.map((prescription, index) => (
                    <Card key={index}>
                      <CardContent className="p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Médicament</Label>
                            <Input
                              value={prescription.medication}
                              onChange={(e) => updatePrescription(index, 'medication', e.target.value)}
                              placeholder="Nom du médicament"
                            />
                          </div>
                          <div>
                            <Label>Dosage</Label>
                            <Input
                              value={prescription.dosage}
                              onChange={(e) => updatePrescription(index, 'dosage', e.target.value)}
                              placeholder="500mg"
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Fréquence</Label>
                            <Input
                              value={prescription.frequency}
                              onChange={(e) => updatePrescription(index, 'frequency', e.target.value)}
                              placeholder="3 fois par jour"
                            />
                          </div>
                          <div>
                            <Label>Durée</Label>
                            <Input
                              value={prescription.duration}
                              onChange={(e) => updatePrescription(index, 'duration', e.target.value)}
                              placeholder="7 jours"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label>Instructions</Label>
                          <Textarea
                            value={prescription.instructions}
                            onChange={(e) => updatePrescription(index, 'instructions', e.target.value)}
                            placeholder="Instructions spéciales..."
                            rows={2}
                          />
                        </div>
                        
                        <div className="flex justify-end">
                          <Button variant="outline" size="sm" onClick={() => removePrescription(index)}>
                            <Trash2 className="h-4 w-4 mr-1" />
                            Supprimer
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Examens de laboratoire */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-lg font-medium">Examens de laboratoire</Label>
                  <Button variant="outline" size="sm" onClick={addLaboratoryTest}>
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {formData.laboratory_tests.map((test, index) => (
                    <Card key={index}>
                      <CardContent className="p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Type d'examen</Label>
                            <Select value={test.test_type} onValueChange={(value) => updateLaboratoryTest(index, 'test_type', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionner" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="blood">Analyse sanguine</SelectItem>
                                <SelectItem value="urine">Analyse d'urine</SelectItem>
                                <SelectItem value="xray">Radio</SelectItem>
                                <SelectItem value="ecg">ECG</SelectItem>
                                <SelectItem value="other">Autre</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Urgence</Label>
                            <Select value={test.urgency} onValueChange={(value) => updateLaboratoryTest(index, 'urgency', value)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="normal">Normal</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                                <SelectItem value="emergency">Urgence absolue</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div>
                          <Label>Notes</Label>
                          <Textarea
                            value={test.notes}
                            onChange={(e) => updateLaboratoryTest(index, 'notes', e.target.value)}
                            placeholder="Notes sur l'examen..."
                            rows={2}
                          />
                        </div>
                        
                        <div className="flex justify-end">
                          <Button variant="outline" size="sm" onClick={() => removeLaboratoryTest(index)}>
                            <Trash2 className="h-4 w-4 mr-1" />
                            Supprimer
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
