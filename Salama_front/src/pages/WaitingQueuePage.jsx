import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { CheckCircle2, Clock, PlayCircle, XCircle, Printer, Users } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../services/apiService.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import PatientSearchInput, { SelectedPatientBadge } from '../components/PatientSearchInput.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';

export default function WaitingQueuePage() {
  const { user } = useAuth();
  const { etablissement } = useEtablissement();
  const { nomCentre } = useSettings();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newVisitorName, setNewVisitorName] = useState('');
  const [newVisitorPriority, setNewVisitorPriority] = useState('normal');
  const [queuePatient, setQueuePatient] = useState(null);
  const [isAddingVisitor, setIsAddingVisitor] = useState(false);

  const establishmentName = nomCentre || etablissement?.nom || user?.etablissement?.nom || 'Centre Médical';

  useEffect(() => {
    loadQueues();
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(loadQueues, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadQueues = async () => {
    try {
      const res = await apiService.getWaitingQueues();
      if (res.success) {
        setQueues(res.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors du chargement de la file d\'attente');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await apiService.updateQueueStatus(id, status);
      if (res.success) {
        toast.success('Statut mis à jour');
        loadQueues();
      }
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleAddVisitor = async (e) => {
    e.preventDefault();
    if (!queuePatient && !newVisitorName.trim()) return;
    setIsAddingVisitor(true);
    try {
      const res = await apiService.addPatientToQueue({
        patient_id: queuePatient?.id,
        visitor_name: queuePatient ? null : newVisitorName,
        priority: newVisitorPriority
      });
      if (res.success) {
        toast.success(`Ajouté à la file d'attente (Ticket: ${res.data.ticket_number})`);
        setNewVisitorName('');
        setQueuePatient(null);
        loadQueues();
      } else {
        toast.error(res.message || 'Erreur lors de l\'ajout');
      }
    } catch (err) {
      toast.error('Erreur lors de l\'ajout à la file d\'attente');
    } finally {
      setIsAddingVisitor(false);
    }
  };

  const handlePrintPlanche = () => {
    const pendingQueues = queues.filter(q => q.status === 'en_attente' || q.status === 'en_consultation');
    if (pendingQueues.length === 0) {
      toast.info('Aucun ticket à imprimer');
      return;
    }

    const ticketsHtml = pendingQueues.map(queue => `
      <div class="ticket">
        <h2>${establishmentName.toUpperCase()}</h2>
        <p>TICKET D'ATTENTE</p>
        ${queue.priority === 'urgence' ? '<div class="priority">URGENCE</div>' : ''}
        <h1>${queue.ticket_number}</h1>
        <p class="name">${queue.visitor_name || (queue.patient ? `${queue.patient.prenom || ''} ${queue.patient.nom || ''}` : 'Inconnu')}</p>
        <p class="date">${new Date(queue.created_at).toLocaleString('fr-FR')}</p>
      </div>
    `).join('');

    const pageHtml = `
      <html>
        <head>
          <title>Planche de tickets</title>
          <style>
            @media print {
              @page { size: A4; margin: 10mm; }
            }
            body { font-family: monospace; text-align: center; margin: 0; padding: 0; background: #fff; }
            .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
            .ticket { border: 1px dashed #ccc; padding: 15px; margin-bottom: 20px; page-break-inside: avoid; }
            h1 { font-size: 32px; margin: 10px 0; }
            h2 { font-size: 16px; margin: 5px 0; border-bottom: 1px dashed #000; padding-bottom: 5px; }
            p { font-size: 14px; margin: 5px 0; }
            .name { font-weight: bold; font-size: 16px; text-transform: uppercase; }
            .date { font-size: 12px; margin-top: 10px; color: #555; }
            .priority { font-weight: bold; border: 1px solid #000; padding: 2px 5px; display: inline-block; margin-bottom: 5px; }
          </style>
        </head>
        <body>
          <div class="grid">
            ${ticketsHtml}
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(pageHtml);
    iframe.contentWindow.document.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 500);
  };

  const handlePrintTicket = (queue) => {
    // Génération simple d'un ticket PDF via iframe et impression
    const ticketHtml = `
      <html>
        <head>
          <title>Ticket d'attente</title>
          <style>
            body { font-family: monospace; text-align: center; padding: 20px; width: 250px; margin: 0 auto; }
            h1 { font-size: 36px; margin: 10px 0; }
            h2 { font-size: 18px; margin: 5px 0; border-bottom: 1px dashed #000; padding-bottom: 10px; }
            p { font-size: 14px; margin: 5px 0; }
            .date { font-size: 12px; margin-top: 20px; color: #555; }
            .priority { font-weight: bold; border: 1px solid #000; padding: 2px 5px; display: inline-block; margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <h2>${establishmentName.toUpperCase()}</h2>
          <p>TICKET D'ATTENTE</p>
          ${queue.priority === 'urgence' ? '<div class="priority">URGENCE</div>' : ''}
          <h1>${queue.ticket_number}</h1>
          <p>${queue.visitor_name || (queue.patient ? `${queue.patient.prenom || ''} ${queue.patient.nom || ''}` : 'Inconnu')}</p>
          <p class="date">${new Date().toLocaleString('fr-FR')}</p>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(ticketHtml);
    iframe.contentWindow.document.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 500);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'en_attente': return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1"/> En attente</Badge>;
      case 'en_consultation': return <Badge className="bg-blue-100 text-blue-800"><PlayCircle className="w-3 h-3 mr-1"/> En consultation</Badge>;
      case 'termine': return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="w-3 h-3 mr-1"/> Terminé</Badge>;
      case 'annule': return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1"/> Annulé</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">File d'attente</h1>
          <p className="text-sm sm:text-base text-slate-500">Gestion des patients en attente de consultation (Aujourd'hui)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrintPlanche} disabled={loading} title="Imprimer tous les tickets en attente sur une page A4">
            <Printer className="w-4 h-4 mr-2" />
            Imprimer Planche (A4)
          </Button>
          <Button variant="outline" onClick={loadQueues} disabled={loading}>
            Rafraîchir
          </Button>
        </div>
      </div>

      <Card className="bg-slate-50 border border-slate-200 mb-6">
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Patient déjà enregistré */}
            <div>
              <PatientSearchInput
                onPatientSelect={setQueuePatient}
                loading={isAddingVisitor}
                label="Patient déjà enregistré"
                placeholder="Rechercher par nom, prénom ou téléphone..."
              />
              {queuePatient && (
                <div className="mt-3">
                  <SelectedPatientBadge
                    patient={queuePatient}
                    onClear={() => setQueuePatient(null)}
                    loading={isAddingVisitor}
                    actionLabel="Retirer"
                    hint="Ticket rattaché à ce patient"
                  />
                </div>
              )}
            </div>

            {/* Visiteur non enregistré */}
            <form onSubmit={handleAddVisitor} className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1">
                <label className="text-sm text-gray-500 mb-1 block">
                  Ou visiteur non enregistré
                </label>
                <input
                  type="text"
                  placeholder="Prénom ou Nom du visiteur"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  value={newVisitorName}
                  onChange={(e) => { setNewVisitorName(e.target.value); setQueuePatient(null); }}
                  disabled={!!queuePatient}
                />
              </div>
              <div>
                <label className="text-sm text-gray-500 mb-1 block">Priorité</label>
                <select
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  value={newVisitorPriority}
                  onChange={(e) => setNewVisitorPriority(e.target.value)}
                >
                  <option value="normal">Normal</option>
                  <option value="urgence">Urgence</option>
                </select>
              </div>
              <Button type="submit" disabled={isAddingVisitor || (!queuePatient && !newVisitorName.trim())}
                className="bg-teal-600 hover:bg-teal-700 text-white mt-6">
                <Clock className="w-4 h-4 mr-2" />
                Ajouter
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-white md:col-span-3 border-teal-500 border-2 shadow-md overflow-hidden relative">
          <div className="absolute top-0 left-0 w-2 h-full bg-teal-500"></div>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-teal-600 font-bold uppercase tracking-wider mb-2">En consultation actuellement</p>
              {queues.find(q => q.status === 'en_consultation') ? (
                <div className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-4">
                  <h2 className="text-5xl md:text-6xl font-black text-slate-900">
                    {queues.find(q => q.status === 'en_consultation').ticket_number}
                  </h2>
                  <h3 className="text-2xl md:text-4xl font-semibold text-slate-700 truncate max-w-lg">
                    {(() => {
                      const current = queues.find(q => q.status === 'en_consultation');
                      return current.visitor_name || (current.patient ? `${current.patient.prenom || ''} ${current.patient.nom || ''}` : 'Inconnu');
                    })()}
                  </h3>
                </div>
              ) : (
                <h3 className="text-xl md:text-2xl font-medium text-slate-400 mt-2">En attente du prochain patient...</h3>
              )}
            </div>
            <div className="hidden md:flex h-20 w-20 bg-teal-50 rounded-full items-center justify-center text-teal-500 flex-shrink-0">
              <PlayCircle className="h-10 w-10" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm flex flex-col justify-center">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">En attente</p>
              <h3 className="text-4xl font-bold text-slate-900 mt-1">
                {queues.filter(q => q.status === 'en_attente').length}
              </h3>
            </div>
            <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Heure d'arrivée</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">Chargement...</TableCell>
              </TableRow>
            ) : queues.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">Aucun patient dans la file d'attente aujourd'hui.</TableCell>
              </TableRow>
            ) : (
              queues.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-bold text-lg">{q.ticket_number}</TableCell>
                  <TableCell>
                    {q.visitor_name || (q.patient ? `${q.patient.prenom || ''} ${q.patient.nom || ''}` : 'Inconnu')}
                  </TableCell>
                  <TableCell>{new Date(q.created_at).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}</TableCell>
                  <TableCell>
                    {q.priority === 'urgence' ? (
                      <Badge variant="destructive">Urgence</Badge>
                    ) : (
                      <Badge variant="secondary">Normal</Badge>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(q.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <Button variant="outline" size="sm" onClick={() => handlePrintTicket(q)} title="Imprimer le ticket">
                        <Printer className="w-4 h-4" />
                      </Button>
                      
                      {q.status === 'en_attente' && (
                        <Button variant="default" size="sm" onClick={() => handleUpdateStatus(q.id, 'en_consultation')}>
                          Démarrer
                        </Button>
                      )}
                      {q.status === 'en_consultation' && (
                        <Button variant="success" size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleUpdateStatus(q.id, 'termine')}>
                          Terminer
                        </Button>
                      )}
                      {(q.status === 'en_attente' || q.status === 'en_consultation') && (
                        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleUpdateStatus(q.id, 'annule')} title="Annuler">
                          <XCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
