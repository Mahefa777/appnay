import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, Clock, User, Stethoscope, Search, Filter, Download } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { toast } from 'sonner';
import { apiService } from '../services/api.js';
import { usePatients } from '../hooks/useApi.js';
import { useDoctors } from '../hooks/useApi.js';

export function ConsultationModuleNew() {
  const { data: patients, loading: patientsLoading } = usePatients();
  const { data: doctors, loading: doctorsLoading } = useDoctors();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPatient, setFilterPatient] = useState('all');
  const [filterDoctor, setFilterDoctor] = useState('all');
  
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

  useEffect(() => {
    loadConsultations();
  }, []);

  const loadConsultations = async () => {
    try {
      setLoading(true);
      const response = await apiService.consultations.getAll();
      setConsultations(response.data.data || []);
    } catch (err) {
      setError(err.message);
      toast.error('Erreur lors du chargement des consultations');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await apiService.consultations.update(editingId, formData);
        toast.success('Consultation mise à jour avec succès');
      } else {
        await apiService.consultations.create(formData);
        toast.success('Consultation créée avec succès');
      }
      
      await loadConsultations();
      resetForm();
      setIsDialogOpen(false);
    } catch (err) {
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
        toast.success('Consultation supprimée avec succès');
        await loadConsultations();
      } catch (err) {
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
    const matchesPatient = filterPatient === 'all' || consultation.patient_id === parseInt(filterPatient);
    const matchesDoctor = filterDoctor === 'all' || consultation.doctor_id === parseInt(filterDoctor);
    
    return matchesSearch && matchesStatus && matchesPatient && matchesDoctor;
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
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-teal-600 hover:bg-teal-700"
              onClick={() => {
                resetForm();
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Consultation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Modifier' : 'Nouvelle'} Consultation</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Patient *</label>
                  <Select value={formData.patient_id} onValueChange={(value) => setFormData({...formData, patient_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients?.map(patient => (
                        <SelectItem key={patient.id} value={patient.id.toString()}>
                          {patient.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Médecin</label>
                  <Select value={formData.doctor_id} onValueChange={(value) => setFormData({...formData, doctor_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un médecin" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors?.map(doctor => (
                        <SelectItem key={doctor.id} value={doctor.id.toString()}>
                          {doctor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Date *</label>
                  <Input 
                    type="date" 
                    value={formData.consultation_date} 
                    onChange={(e) => setFormData({...formData, consultation_date: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Heure</label>
                  <Input 
                    type="time" 
                    value={formData.consultation_time} 
                    onChange={(e) => setFormData({...formData, consultation_time: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Frais de consultation</label>
                  <Input 
                    type="number" 
                    step="0.01"
                    value={formData.consultation_fee} 
                    onChange={(e) => setFormData({...formData, consultation_fee: e.target.value})}
                    placeholder="0.00"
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
                <Textarea 
                  value={formData.symptoms}
                  onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
                  placeholder="Décrire les symptômes observés"
                  rows={3}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Diagnostic</label>
                <Textarea 
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                  placeholder="Diagnostic posé"
                  rows={3}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Traitement</label>
                <Textarea 
                  value={formData.treatment}
                  onChange={(e) => setFormData({...formData, treatment: e.target.value})}
                  placeholder="Traitement prescrit"
                  rows={3}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Notes</label>
                <Textarea 
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Notes supplémentaires"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Prochain suivi</label>
                  <Input 
                    type="date" 
                    value={formData.next_follow_up} 
                    onChange={(e) => setFormData({...formData, next_follow_up: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Statut</label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completed">Terminée</SelectItem>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="cancelled">Annulée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Statut paiement</label>
                  <Select value={formData.payment_status} onValueChange={(value) => setFormData({...formData, payment_status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paid">Payé</SelectItem>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="unpaid">Impayé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSave} disabled={!formData.patient_id || !formData.consultation_date}>
                  {editingId ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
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
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="completed">Terminées</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="cancelled">Annulées</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPatient} onValueChange={setFilterPatient}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Patient" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les patients</SelectItem>
            {patients?.map(patient => (
              <SelectItem key={patient.id} value={patient.id.toString()}>
                {patient.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterDoctor} onValueChange={setFilterDoctor}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Médecin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les médecins</SelectItem>
            {doctors?.map(doctor => (
              <SelectItem key={doctor.id} value={doctor.id.toString()}>
                {doctor.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
    </div>
  );
}
