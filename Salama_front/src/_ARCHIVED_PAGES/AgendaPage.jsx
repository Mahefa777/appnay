import { useState } from 'react';
import { Calendar, Clock, Users, Plus, Filter, Search } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';

export default function AgendaPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    duration: 30,
    type: 'consultation',
    status: 'scheduled',
    notes: ''
  });

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apt.doctorName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDate = apt.date === selectedDate;
    
    if (filterStatus === 'all') return matchesSearch && matchesDate;
    return matchesSearch && matchesDate && apt.status === filterStatus;
  });

  const handleSave = () => {
    if (!formData.patientId || !formData.doctorId || !formData.date || !formData.time) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    const patient = patients.find(p => p.id === formData.patientId);
    const doctor = doctors.find(d => d.id === formData.doctorId);

    const appointmentData = {
      id: `A${String(appointments.length + 1).padStart(3, '0')}`,
      patientId: formData.patientId,
      doctorId: formData.doctorId,
      patientName: patient?.name || 'Inconnu',
      doctorName: doctor?.name || 'Inconnu',
      date: formData.date,
      time: formData.time,
      duration: formData.duration,
      type: formData.type,
      status: formData.status,
      notes: formData.notes
    };

    addAppointment(appointmentData);
    toast.success('Rendez-vous créé avec succès');
    resetForm();
    setIsDialogOpen(false);
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      date: new Date().toISOString().split('T')[0],
      time: '09:00',
      duration: 30,
      type: 'consultation',
      status: 'scheduled',
      notes: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'scheduled':
        return <Badge className="bg-blue-100 text-blue-800">Programmé</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Terminé</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">Annulé</Badge>;
      case 'no-show':
        return <Badge className="bg-orange-100 text-orange-800">Absent</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'consultation':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'follow-up':
        return <Clock className="h-4 w-4 text-green-600" />;
      case 'emergency':
        return <Calendar className="h-4 w-4 text-red-600" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-600" />;
    }
  };

  const timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agenda</h1>
          <p className="text-gray-500">Gestion des rendez-vous et consultations.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Nouveau Rendez-vous
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Nouveau Rendez-vous</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} className="border rounded p-2">
                  <option value="">Patient</option>
                  {patients?.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
                <select value={formData.doctorId} onChange={(e) => setFormData({...formData, doctorId: e.target.value})} className="border rounded p-2">
                  <option value="">Médecin</option>
                  {doctors?.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                <select value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} className="border rounded p-2">
                  <option value="">Heure</option>
                  {timeSlots.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <select value={formData.duration} onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})} className="border rounded p-2">
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>1 heure</option>
                  <option value={90}>1h 30min</option>
                  <option value={120}>2 heures</option>
                </select>
                <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="border rounded p-2">
                  <option value="consultation">Consultation</option>
                  <option value="follow-up">Suivi</option>
                  <option value="emergency">Urgence</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Notes</label>
                <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Créer</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher un rendez-vous..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="max-w-xs"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded p-2"
          >
            <option value="all">Tous les statuts</option>
            <option value="scheduled">Programmé</option>
            <option value="completed">Terminé</option>
            <option value="cancelled">Annulé</option>
            <option value="no-show">Absent</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredAppointments.length} rendez-vous
        </div>
      </div>

      <div className="grid gap-4">
        {filteredAppointments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucun rendez-vous trouvé pour cette date</p>
            </CardContent>
          </Card>
        ) : (
          filteredAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    {getTypeIcon(appointment.type)}
                    <div>
                      <CardTitle className="text-lg">{appointment.patientName}</CardTitle>
                      <div className="flex gap-4 text-sm text-gray-500 mt-1">
                        <span>{appointment.time}</span>
                        <span>{appointment.duration} min</span>
                        <span>Dr. {appointment.doctorName}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(appointment.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {appointment.notes && (
                  <div className="p-3 bg-gray-50 text-sm text-gray-700 rounded">
                    📝 {appointment.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
