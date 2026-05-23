import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, Clock, User, Stethoscope, Search, Filter, FileText, Heart, Activity, DollarSign, AlertCircle, CheckCircle, XCircle, UserCheck, CalendarDays, CreditCard, Clipboard, Pill } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { toast } from 'sonner';
import { useApp } from '../context/AppContext.jsx';
import { apiService } from '../services/api.js';

export function ConsultationModuleFixed() {
  const { patients, doctors } = useApp();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [newPatientData, setNewPatientData] = useState({
    name: '',
    phone: '',
    date_of_birth: '',
    gender: 'M',
    address: ''
  });
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    consultation_date: new Date().toISOString().split('T')[0],
    consultation_time: '',
    reason: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    next_follow_up: '',
    status: 'completed',
    consultation_fee: '',
    payment_status: 'pending'
  });
  
  // Charger les consultations depuis l'API
  useEffect(() => {
    loadConsultations();
  }, []);

  const loadConsultations = async () => {
    try {
      setLoading(true);
      const response = await apiService.consultations.getAll();
      const data = response.data?.data || response.data || [];
      setConsultations(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      console.error('Erreur lors du chargement des consultations:', err);
      setError(err.message);
      setLoading(false);
      setConsultations([]);
    }
  };

  const handleSave = async () => {
    try {
      let currentPatientId = formData.patient_id;

      if (isNewPatient) {
        if (!newPatientData.name || !newPatientData.phone) {
          toast.error('Veuillez remplir le nom et le téléphone du nouveau patient');
          return;
        }
        const patientResponse = await apiService.patients.create(newPatientData);
        currentPatientId = patientResponse.data.data.id;
      }

      if (!currentPatientId || !formData.consultation_date) {
        toast.error('Veuillez remplir les champs obligatoires (Patient et Date)');
        return;
      }

      if (editingId) {
        const response = await apiService.consultations.update(editingId, { ...formData, patient_id: currentPatientId });
        setConsultations(prev => prev.map(c => c.id === editingId ? response.data.data : c));
        toast.success('Consultation mise à jour avec succès');
      } else {
        const response = await apiService.consultations.create({ ...formData, patient_id: currentPatientId });
        setConsultations(prev => [...prev, response.data.data]);
        toast.success('Consultation créée avec succès');
      }
      
      resetForm();
      setIsDialogOpen(false);
    } catch (err) {
      console.error('Erreur lors de la sauvegarde:', err);
      toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (consultation) => {
    setFormData({
      patient_id: consultation.patient_id?.toString() || '',
      doctor_id: consultation.doctor_id?.toString() || '',
      consultation_date: consultation.consultation_date || '',
      consultation_time: consultation.consultation_time || '',
      reason: consultation.reason || '',
      symptoms: consultation.symptoms || '',
      diagnosis: consultation.diagnosis || '',
      treatment: consultation.treatment || '',
      notes: consultation.notes || '',
      next_follow_up: consultation.next_follow_up || '',
      status: consultation.status || 'completed',
      consultation_fee: consultation.consultation_fee || '',
      payment_status: consultation.payment_status || 'pending'
    });
    setEditingId(consultation.id);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette consultation ?')) {
      try {
        await apiService.consultations.delete(id);
        setConsultations(prev => prev.filter(c => c.id !== id));
        toast.success('Consultation supprimée avec succès');
      } catch (err) {
        console.error('Erreur lors de la suppression:', err);
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      doctor_id: '',
      consultation_date: new Date().toISOString().split('T')[0],
      consultation_time: '',
      reason: '',
      symptoms: '',
      diagnosis: '',
      treatment: '',
      notes: '',
      next_follow_up: '',
      status: 'completed',
      consultation_fee: '',
      payment_status: 'pending'
    });
    setEditingId(null);
    setIsNewPatient(false);
    setNewPatientData({ name: '', phone: '', date_of_birth: '', gender: 'M', address: '' });
  };

  const getPatientName = (id) => {
    if (!patients) return 'Inconnu';
    const patient = patients.find(p => p.id === parseInt(id));
    return patient ? patient.name : 'Inconnu';
  };

  const getDoctorName = (id) => {
    if (!doctors) return 'Non assigné';
    const doctor = doctors.find(d => d.id === parseInt(id));
    return doctor ? doctor.name : 'Non assigné';
  };

  const getStatusBadge = (status) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800'
    };
    const labels = {
      completed: 'Terminée',
      cancelled: 'Annulée',
      pending: 'En attente'
    };
    return (
      <Badge className={colors[status] || colors.pending}>
        {labels[status] || labels.pending}
      </Badge>
    );
  };

  const getPaymentBadge = (status) => {
    const colors = {
      paid: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      unpaid: 'bg-red-100 text-red-800'
    };
    const labels = {
      paid: 'Payé',
      pending: 'En attente',
      unpaid: 'Impayé'
    };
    return (
      <Badge className={colors[status] || colors.pending}>
        {labels[status] || labels.pending}
      </Badge>
    );
  };

  const filteredConsultations = consultations.filter(consultation => {
    const matchesSearch = searchTerm === '' || 
      getPatientName(consultation.patient_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDoctorName(consultation.doctor_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (consultation.reason && consultation.reason.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'all' || consultation.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  if (loading && consultations.length === 0) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Consultations Médicales</h1>
          <p className="text-gray-500">Gérez les consultations et dossiers médicaux des patients.</p>
        </div>
        <Button 
          className="bg-teal-600 hover:bg-teal-700"
          onClick={() => {
            resetForm();
            setIsDialogOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Nouvelle Consultation
        </Button>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher par patient, médecin ou raison..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border rounded-md bg-white"
        >
          <option value="all">Tous les statuts</option>
          <option value="completed">Terminées</option>
          <option value="pending">En attente</option>
          <option value="cancelled">Annulées</option>
        </select>
      </div>

      <div className="grid gap-4">
        {filteredConsultations.map(consultation => (
          <Card key={consultation.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{getPatientName(consultation.patient_id)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-gray-500" />
                      <span>{getDoctorName(consultation.doctor_id)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>{consultation.consultation_date}</span>
                    </div>
                    {consultation.consultation_time && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>{consultation.consultation_time}</span>
                      </div>
                    )}
                  </div>
                  
                  {consultation.reason && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Raison: </span>
                      <span className="text-sm">{consultation.reason}</span>
                    </div>
                  )}
                  
                  {consultation.symptoms && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Symptômes: </span>
                      <span className="text-sm text-gray-600">{consultation.symptoms}</span>
                    </div>
                  )}
                  
                  {consultation.diagnosis && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Diagnostic: </span>
                      <span className="text-sm text-gray-600">{consultation.diagnosis}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 mt-3">
                    {getStatusBadge(consultation.status)}
                    {consultation.consultation_fee && (
                      <span className="text-sm font-medium">{consultation.consultation_fee} MGA</span>
                    )}
                    {getPaymentBadge(consultation.payment_status)}
                    {consultation.next_follow_up && (
                      <span className="text-sm text-gray-500">Suivi: {consultation.next_follow_up}</span>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(consultation)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(consultation.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredConsultations.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Aucune consultation trouvée
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="overflow-y-auto" style={{ width: '90vw', height: '90vh', maxWidth: '90vw', maxHeight: '90vh' }}>
          <DialogHeader className="pb-6 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 rounded-lg">
                <Stethoscope className="h-6 w-6 text-teal-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold">
                  {editingId ? 'Modifier' : 'Nouvelle'} Consultation
                </DialogTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Remplissez les informations de la consultation médicale
                </p>
              </div>
            </div>
          </DialogHeader>
          
          <div className="py-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8">
                <TabsTrigger value="basic" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Informations
                </TabsTrigger>
                <TabsTrigger value="medical" className="flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Dossier médical
                </TabsTrigger>
                <TabsTrigger value="treatment" className="flex items-center gap-2">
                  <Pill className="h-4 w-4" />
                  Traitement
                </TabsTrigger>
                <TabsTrigger value="admin" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Administration
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="space-y-8">
                <div className="bg-gradient-to-r from-blue-50 to-teal-50 p-6 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-2 mb-4">
                    <UserCheck className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-blue-900">Informations Patient & Médecin</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="patient" className="flex items-center gap-2 font-medium text-blue-900">
                          <User className="h-4 w-4" />
                          Patient <span className="text-red-500">*</span>
                        </Label>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 text-xs text-blue-600 px-2 hover:bg-blue-100"
                          onClick={() => setIsNewPatient(!isNewPatient)}
                        >
                          {isNewPatient ? "Choisir existant" : "+ Nouveau Patient"}
                        </Button>
                      </div>
                      
                      {!isNewPatient ? (
                        <select 
                          id="patient"
                          value={formData.patient_id} 
                          onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                          className="w-full h-11 px-4 rounded-lg border border-blue-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        >
                          <option value="">Sélectionner un patient</option>
                          {patients?.map(patient => (
                            <option key={patient.id} value={patient.id}>
                              {patient.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="space-y-3 p-3 bg-blue-50/50 rounded-lg border border-blue-200">
                          <Input 
                            placeholder="Nom complet *" 
                            value={newPatientData.name}
                            onChange={e => setNewPatientData({...newPatientData, name: e.target.value})}
                            className="bg-white"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <Input 
                              placeholder="Téléphone *" 
                              value={newPatientData.phone}
                              onChange={e => setNewPatientData({...newPatientData, phone: e.target.value})}
                              className="bg-white"
                            />
                            <select 
                              className="px-3 rounded-md border border-gray-200 bg-white"
                              value={newPatientData.gender}
                              onChange={e => setNewPatientData({...newPatientData, gender: e.target.value})}
                            >
                              <option value="M">Homme</option>
                              <option value="F">Femme</option>
                            </select>
                          </div>
                          <Input 
                            type="date"
                            placeholder="Date de naissance" 
                            value={newPatientData.date_of_birth}
                            onChange={e => setNewPatientData({...newPatientData, date_of_birth: e.target.value})}
                            className="bg-white"
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="doctor" className="flex items-center gap-2 font-medium text-blue-900">
                        <Stethoscope className="h-4 w-4" />
                        Médecin traitant
                      </Label>
                      <select 
                        id="doctor"
                        value={formData.doctor_id} 
                        onChange={(e) => setFormData({...formData, doctor_id: e.target.value})}
                        className="w-full h-11 px-4 rounded-lg border border-blue-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      >
                        <option value="">Sélectionner un médecin</option>
                        {doctors?.map(doctor => (
                          <option key={doctor.id} value={doctor.id}>
                            {doctor.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="date" className="flex items-center gap-2 font-medium text-blue-900">
                        <CalendarDays className="h-4 w-4" />
                        Date de consultation <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        id="date"
                        type="date" 
                        value={formData.consultation_date} 
                        onChange={(e) => setFormData({...formData, consultation_date: e.target.value})}
                        className="h-11 px-4 rounded-lg border border-blue-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="h-5 w-5 text-purple-600" />
                    <h3 className="text-lg font-semibold text-purple-900">Planning & Tarification</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="time" className="flex items-center gap-2 font-medium text-purple-900">
                        <Clock className="h-4 w-4" />
                        Heure de consultation
                      </Label>
                      <Input 
                        id="time"
                        type="time" 
                        value={formData.consultation_time} 
                        onChange={(e) => setFormData({...formData, consultation_time: e.target.value})}
                        className="h-11 px-4 rounded-lg border border-purple-200 bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="fee" className="flex items-center gap-2 font-medium text-purple-900">
                        <DollarSign className="h-4 w-4" />
                        Frais de consultation (MGA)
                      </Label>
                      <Input 
                        id="fee"
                        type="number" 
                        step="0.01"
                        value={formData.consultation_fee} 
                        onChange={(e) => setFormData({...formData, consultation_fee: e.target.value})}
                        placeholder="0.00"
                        className="h-11 px-4 rounded-lg border border-purple-200 bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-green-900">Motif de consultation</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reason" className="font-medium text-green-900">
                      Raison principale de la consultation
                    </Label>
                    <Input 
                      id="reason"
                      value={formData.reason} 
                      onChange={(e) => setFormData({...formData, reason: e.target.value})}
                      placeholder="ex: Contrôle tensionnel, douleur abdominale, fièvre..."
                      className="h-11 px-4 rounded-lg border border-green-200 bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="medical" className="space-y-8">
                <div className="bg-gradient-to-r from-red-50 to-orange-50 p-6 rounded-xl border border-red-200">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <h3 className="text-lg font-semibold text-red-900">Symptômes & Observations</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="symptoms" className="font-medium text-red-900">
                      Symptômes observés
                    </Label>
                    <Textarea 
                      id="symptoms"
                      value={formData.symptoms}
                      onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
                      placeholder="Décrire en détail les symptômes observés, leur durée, leur intensité..."
                      rows={4}
                      className="px-4 py-3 rounded-lg border border-red-200 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-blue-900">Diagnostic</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="diagnosis" className="font-medium text-blue-900">
                      Diagnostic posé
                    </Label>
                    <Textarea 
                      id="diagnosis"
                      value={formData.diagnosis}
                      onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                      placeholder="Diagnostic précis basé sur l'examen clinique et les symptômes..."
                      rows={4}
                      className="px-4 py-3 rounded-lg border border-blue-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-gray-50 to-slate-50 p-6 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Clipboard className="h-5 w-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Notes cliniques</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes" className="font-medium text-gray-900">
                      Observations et notes supplémentaires
                    </Label>
                    <Textarea 
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      placeholder="Notes importantes, observations particulières, recommandations..."
                      rows={3}
                      className="px-4 py-3 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-all resize-none"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="treatment" className="space-y-8">
                <div className="bg-gradient-to-r from-green-50 to-teal-50 p-6 rounded-xl border border-green-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Pill className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-green-900">Plan de traitement</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="treatment" className="font-medium text-green-900">
                      Traitement prescrit
                    </Label>
                    <Textarea 
                      id="treatment"
                      value={formData.treatment}
                      onChange={(e) => setFormData({...formData, treatment: e.target.value})}
                      placeholder="Médicaments prescrits, posologie, durée du traitement, instructions..."
                      rows={5}
                      className="px-4 py-3 rounded-lg border border-green-200 bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-6 rounded-xl border border-yellow-200">
                  <div className="flex items-center gap-2 mb-4">
                    <CalendarDays className="h-5 w-5 text-yellow-600" />
                    <h3 className="text-lg font-semibold text-yellow-900">Suivi et recommandations</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="followup" className="font-medium text-yellow-900">
                      Prochain rendez-vous
                    </Label>
                    <Input 
                      id="followup"
                      type="date" 
                      value={formData.next_follow_up} 
                      onChange={(e) => setFormData({...formData, next_follow_up: e.target.value})}
                      className="h-11 px-4 rounded-lg border border-yellow-200 bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="admin" className="space-y-8">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-200">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="h-5 w-5 text-indigo-600" />
                    <h3 className="text-lg font-semibold text-indigo-900">Statut de la consultation</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="status" className="flex items-center gap-2 font-medium text-indigo-900">
                        <Activity className="h-4 w-4" />
                        Statut
                      </Label>
                      <select 
                        id="status"
                        value={formData.status} 
                        onChange={(e) => setFormData({...formData, status: e.target.value})}
                        className="w-full h-11 px-4 rounded-lg border border-indigo-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        <option value="completed">✅ Terminée</option>
                        <option value="pending">⏳ En attente</option>
                        <option value="cancelled">❌ Annulée</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="payment" className="flex items-center gap-2 font-medium text-indigo-900">
                        <CreditCard className="h-4 w-4" />
                        Statut de paiement
                      </Label>
                      <select 
                        id="payment"
                        value={formData.payment_status} 
                        onChange={(e) => setFormData({...formData, payment_status: e.target.value})}
                        className="w-full h-11 px-4 rounded-lg border border-indigo-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        <option value="paid">💰 Payé</option>
                        <option value="pending">⏳ En attente</option>
                        <option value="unpaid">❌ Impayé</option>
                      </select>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex justify-between items-center py-6 border-t bg-gray-50 px-6 -mx-6 -mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <AlertCircle className="h-4 w-4" />
              <span>* Champs obligatoires</span>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
                className="px-6 py-2 h-11"
              >
                Annuler
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={!formData.patient_id || !formData.consultation_date}
                className="px-6 py-2 h-11 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingId ? '✏️ Mettre à jour' : '➕ Créer la consultation'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
