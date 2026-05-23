import { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  MoreHorizontal,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Calendar } from '@/components/ui/calendar.jsx';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog.jsx';
import { Input } from '@/components/ui/input.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAppointments, usePatients, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';

export function AgendaModule() {
  const { addAppointment } = useApp();
  const { data: appointments, loading, error, execute: refreshAppointments } = useAppointments();
  const { data: patients } = usePatients();
  const { execute: createAppointment } = useApi(apiService.appointments.create);
  const { execute: updateAppointment } = useApi(apiService.appointments.update);
  const { execute: deleteAppointment } = useApi(apiService.appointments.delete);
  const [date, setDate] = useState(new Date());
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '1',
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '09:00',
    endTime: '09:30',
    priority: 'normal',
    status: 'planned',
    reason: ''
  });

  const getPatientName = (id) => {
    const p = patients?.data?.find(p => p.id === id);
    return p ? p.name : 'Inconnu';
  };

  const handleSubmit = async () => {
    if (!formData.patientId || !formData.reason) {
      toast.error('Veuillez sélectionner un patient et indiquer le motif');
      return;
    }
    try {
      await createAppointment({
        patient_id: formData.patientId,
        doctor_id: formData.doctorId,
        appointment_date: formData.date,
        appointment_time: formData.startTime,
        status: 'scheduled',
        reason: formData.reason,
        consultation_fee: 0,
        payment_status: 'pending'
      });
      setIsAddDialogOpen(false);
      toast.success('Rendez-vous planifié');
      refreshAppointments();
      setFormData({
        patientId: '',
        doctorId: '1',
        date: format(new Date(), 'yyyy-MM-dd'),
        startTime: '09:00',
        endTime: '09:30',
        priority: 'normal',
        status: 'planned',
        reason: ''
      });
    } catch (error) {
      toast.error('Erreur lors de la planification du rendez-vous');
    }
  };

  const filteredAppointments = appointments?.data?.filter(apt => 
    date ? apt.appointment_date === format(date, 'yyyy-MM-dd') : true
  ) || [];

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement des rendez-vous...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des rendez-vous: {error}</p>
          <Button onClick={refreshAppointments} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agenda & Planification</h1>
          <p className="text-gray-500">Gérez les rendez-vous et la disponibilité des médecins.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <Plus className="mr-2 h-4 w-4" /> Nouveau RDV
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Planifier un rendez-vous</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Patient</label>
                <select 
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={formData.patientId}
                  onChange={e => setFormData({...formData, patientId: e.target.value})}
                >
                  <option value="">Sélectionner un patient</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date</label>
                  <Input 
                    type="date" 
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Heure</label>
                  <Input 
                    type="time" 
                    value={formData.startTime}
                    onChange={e => setFormData({...formData, startTime: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Motif</label>
                <Input 
                  placeholder="Motif de la consultation" 
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Priorité</label>
                <select 
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={formData.priority}
                  onChange={e => setFormData({...formData, priority: e.target.value})}
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="follow-up">Suivi</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Confirmer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Calendrier</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border"
              locale={fr}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">
              Rendez-vous du {date ? format(date, 'dd MMMM yyyy', { locale: fr }) : 'Jour'}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="icon"><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon"><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredAppointments.map((apt) => (
                <div key={apt.id} className="flex items-start gap-4 p-4 rounded-xl border bg-white hover:shadow-md transition-shadow">
                  <div className="flex flex-col items-center justify-center w-20 py-2 bg-teal-50 rounded-lg text-teal-700">
                    <span className="text-lg font-bold">{apt.appointment_time}</span>
                    <span className="text-xs opacity-70">30 min</span>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-gray-900">{getPatientName(apt.patient_id)}</h4>
                      <Badge variant="secondary">
                        Normal
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <User className="h-3 w-3" /> Dr. {apt.doctor?.name || 'Non assigné'}
                    </p>
                    <p className="text-sm text-gray-500 italic">"{apt.reason}"</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                    <Badge className={
                      apt.status === 'confirmed' ? 'bg-blue-100 text-blue-700' : 
                      apt.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }>
                      {apt.status === 'confirmed' ? 'Confirmé' : apt.status === 'planned' ? 'Planifié' : apt.status}
                    </Badge>
                  </div>
                </div>
              ))}
              {filteredAppointments.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  Aucun rendez-vous prévu pour cette date.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
