import { useState, useEffect, useCallback } from 'react';
import Pagination from '../components/ui/Pagination.jsx';
import { 
  Search, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  XCircle, 
  FileText,
  User,
  CreditCard,
  Plus,
  Download,
  FileType,
  FileSpreadsheet,
  Trash2
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalHeader, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { exportInvoiceToWord, exportInvoiceToPdf } from '../lib/exportInvoice.js';
import apiService from '../services/apiService.js';
import { usePermissions } from '../hooks/usePermissions.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';

export default function CareSessionsPage() {
  const { canViewPrices, canManageInvoices } = usePermissions();
  const { settings, devise } = useSettings();
  const [exportingId, setExportingId] = useState(null);

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchPatient, setSearchPatient] = useState('');

  // Delete confirm state
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Timeline modal state
  const [selectedSession, setSelectedSession] = useState(null);
  const [timelineData, setTimelineData] = useState(null);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);

  // Invoice generation state
  const [isGenerateInvoiceOpen, setIsGenerateInvoiceOpen] = useState(false);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);

  // Export de facture state (choix du format)
  const [exportSession, setExportSession] = useState(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getCareSessions({
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        search: searchPatient || undefined,
        page,
        per_page: 15,
      });

      if (res.success && res.data) {
        setSessions(res.data.data || res.data);
        setTotalPages(res.data.last_page || 1);
      }
    } catch (err) {
      toast.error('Erreur lors du chargement des sessions de soins');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, dateFrom, dateTo, searchPatient]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleOpenTimeline = async (session) => {
    setSelectedSession(session);
    setIsTimelineOpen(true);
    try {
      const res = await apiService.getCareSessionTimeline(session.id);
      if (res.success) {
        setTimelineData(res.data);
      }
    } catch (err) {
      toast.error('Erreur lors de la récupération de la timeline');
    }
  };

  const handleMarkReadyToBill = async (id) => {
    try {
      const res = await apiService.markCareSessionReadyToBill(id);
      if (res.success) {
        toast.success('Session marquée prête à facturer');
        fetchSessions();
        if (selectedSession?.id === id) {
          handleOpenTimeline({ ...selectedSession, status: 'ready_to_bill' });
        }
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch (err) {
      toast.error('Erreur lors de la mise à jour de la session');
    }
  };

  const handleCloseSession = async (id) => {
    try {
      const res = await apiService.closeCareSession(id);
      if (res.success) {
        toast.success('Session clôturée avec succès');
        fetchSessions();
        setIsTimelineOpen(false);
      }
    } catch (err) {
      toast.error('Erreur lors de la clôture');
    }
  };

  const handleDeleteSession = async () => {
    if (!sessionToDelete) return;
    setDeleting(true);
    try {
      const res = await apiService.deleteCareSession(sessionToDelete.id);
      if (res.success) {
        toast.success('Session supprimée avec succès');
        setIsDeleteOpen(false);
        setSessionToDelete(null);
        fetchSessions();
      } else {
        toast.error(res.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const handleGenerateInvoice = async () => {
    if (!selectedSession) return;
    setGeneratingInvoice(true);
    try {
      const res = await apiService.generateInvoiceFromSession(selectedSession.id);
      if (res.success) {
        toast.success('Facture générée avec succès');
        setIsGenerateInvoiceOpen(false);
        fetchSessions();
        handleOpenTimeline(selectedSession);
      } else {
        toast.error(res.message || 'Erreur lors de la génération de la facture');
      }
    } catch (err) {
      toast.error('Erreur lors de la génération');
    } finally {
      setGeneratingInvoice(false);
    }
  };

  const handleExportInvoice = async (invoice, format, session = null) => {
    if (!invoice) return;
    const exportKey = `${invoice.id}-${format}`;
    setExportingId(exportKey);
    try {
      let fullInvoice = invoice;
      const rawLines = Array.isArray(fullInvoice?.invoice_items) && fullInvoice.invoice_items.length
        ? fullInvoice.invoice_items
        : (Array.isArray(fullInvoice?.invoiceItems) && fullInvoice.invoiceItems.length
            ? fullInvoice.invoiceItems
            : (Array.isArray(fullInvoice?.items) ? fullInvoice.items : []));

      // Si les lignes ou le patient ne sont pas chargés, charger le détail complet depuis l'API
      if (!rawLines.length || !fullInvoice.patient) {
        const res = await apiService.getInvoice(invoice.id);
        if (res.success && res.data) {
          fullInvoice = res.data;
        }
      }

      // Si le patient manque encore, compléter avec le patient de la session
      const patientFallback = session?.patient || selectedSession?.patient;
      if (!fullInvoice.patient && patientFallback) {
        fullInvoice = { ...fullInvoice, patient: patientFallback };
      }

      if (format === 'word') {
        exportInvoiceToWord(fullInvoice, settings);
        toast.success(`Facture ${fullInvoice.invoice_number || ''} exportée en Word (.doc)`);
      } else {
        exportInvoiceToPdf(fullInvoice, settings);
        toast.success(`Facture ${fullInvoice.invoice_number || ''} exportée en PDF`);
      }
      // Fermer le sélecteur de format une fois le document généré
      setExportSession(null);
    } catch (err) {
      console.error(`Erreur export ${format}:`, err);
      toast.error(`Erreur lors de l'exportation de la facture en ${format === 'word' ? 'Word' : 'PDF'}`);
    } finally {
      setExportingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">En cours</Badge>;
      case 'ready_to_bill':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Prêt à facturer</Badge>;
      case 'closed':
        return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Clôturée</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-slate-100 text-slate-600 border-slate-300">Annulée</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sessions de soins & Parcours Patients</h1>
          <p className="text-sm text-slate-500 mt-1">
            Suivi centralisé des activités médicales et transmission directe vers la facturation.
          </p>
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-3 items-center flex-1">
            <Input
              placeholder="Rechercher un patient..."
              value={searchPatient}
              onChange={(e) => { setSearchPatient(e.target.value); setPage(1); }}
              className="w-52 h-9 text-sm"
            />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
            >
              <option value="">Tous les statuts</option>
              <option value="open">En cours (open)</option>
              <option value="ready_to_bill">Prêt à facturer</option>
              <option value="closed">Clôturées</option>
              <option value="cancelled">Annulées</option>
            </select>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 whitespace-nowrap">Du</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                className="border border-slate-200 rounded-lg px-2 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              />
              <label className="text-xs text-slate-500 whitespace-nowrap">Au</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                className="border border-slate-200 rounded-lg px-2 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              />
            </div>
            {(searchPatient || statusFilter || dateFrom || dateTo) && (
              <button
                onClick={() => { setSearchPatient(''); setStatusFilter(''); setDateFrom(''); setDateTo(''); setPage(1); }}
                className="text-xs text-slate-400 hover:text-slate-600 underline"
              >
                Réinitialiser
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Liste des sessions */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Session</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Ouverture</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                    Chargement des sessions...
                  </TableCell>
                </TableRow>
              ) : sessions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                    Aucune session de soins trouvée.
                  </TableCell>
                </TableRow>
              ) : (
                sessions.map((session) => (
                  <TableRow key={session.id} className="hover:bg-slate-50/80">
                    <TableCell className="font-mono text-xs font-semibold text-slate-800">
                      {session.session_number}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-900">
                        {session.patient ? `${session.patient.nom} ${session.patient.prenom}` : 'Patient non rattaché'}
                      </div>
                      <div className="text-xs text-slate-400">{session.patient?.phone || ''}</div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {new Date(session.opened_at).toLocaleString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </TableCell>
                    <TableCell>{getStatusBadge(session.status)}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleOpenTimeline(session)}>
                        <FileText className="w-3.5 h-3.5 mr-1.5" />
                        Timeline
                      </Button>
                      {canManageInvoices() && session.status === 'open' && (
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleMarkReadyToBill(session.id)}
                          className="bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200"
                        >
                          Prêt à facturer
                        </Button>
                      )}
                      {canManageInvoices() && session.status === 'ready_to_bill' && (
                        <Button 
                          size="sm" 
                          onClick={() => { setSelectedSession(session); setIsGenerateInvoiceOpen(true); }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                          Facturer
                        </Button>
                      )}
                      {canViewPrices() && session.invoices?.length > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={() => setExportSession(session)}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Facture
                        </Button>
                      )}
                      {canManageInvoices() && !session.invoices?.length && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => { setSessionToDelete(session); setIsDeleteOpen(true); }}
                          title="Supprimer la session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      {/* Modal Timeline */}
      {isTimelineOpen && selectedSession && (
        <Modal isOpen={isTimelineOpen} onClose={() => setIsTimelineOpen(false)} size="lg">
          <ModalHeader>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Parcours de Soins — {selectedSession.session_number}
                </h3>
                <p className="text-xs text-slate-500">
                  Patient : {selectedSession.patient?.nom} {selectedSession.patient?.prenom}
                </p>
              </div>
              <div>{getStatusBadge(selectedSession.status)}</div>
            </div>
          </ModalHeader>
          <ModalBody className="space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Actes et prestations facturables enregistrées */}
            <div>
              <h4 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">
                Prestations médicales & Examens
              </h4>
              <div className="space-y-2">
                {timelineData?.billing_items?.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">Aucune prestation enregistrée pour l'instant.</p>
                ) : (
                  timelineData?.billing_items?.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                      <div>
                        <div className="font-medium text-sm text-slate-800">{item.label}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>Quantité : {item.quantity}</span>
                          <span>•</span>
                          <span>Statut :</span>
                          {item.status === 'paid' ? (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-100 text-emerald-800">
                              Payé
                            </span>
                          ) : item.status === 'invoiced' ? (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-blue-100 text-blue-800">
                              Facturé
                            </span>
                          ) : item.status === 'pending' ? (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-100 text-amber-800">
                              En attente
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                              {item.status}
                            </span>
                          )}
                        </div>
                      </div>
                      {canViewPrices() && (
                        <div className="text-sm font-bold text-slate-900">
                          {Number(item.total_amount).toLocaleString('fr-FR')} {devise || 'Ar'}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Factures liées */}
            {canViewPrices() && timelineData?.invoices?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">
                  Factures émises
                </h4>
                <div className="space-y-2">
                  {timelineData.invoices.map((inv) => (
                    <div key={inv.id} className="flex justify-between items-center p-3 rounded-lg border border-emerald-100 bg-emerald-50/30">
                      <div>
                        <div className="font-mono text-xs font-bold text-emerald-800">{inv.invoice_number}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>Statut :</span>
                            {inv.status === 'paid' || inv.status === 'paye' ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-100 text-emerald-800">
                                Payée
                              </span>
                            ) : inv.status === 'partially_paid' ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-100 text-amber-800">
                                Partiellement payée
                              </span>
                            ) : inv.status === 'draft' ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                                Brouillon
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-blue-100 text-blue-800">
                                {inv.status}
                              </span>
                            )}
                          </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-sm font-bold text-slate-900">
                            Total : {Number(inv.total_amount).toLocaleString('fr-FR')} {devise || 'Ar'}
                          </div>
                          <div className="text-xs text-emerald-700">
                            Payé : {Number(inv.paid_amount).toLocaleString('fr-FR')} {devise || 'Ar'}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            title="Télécharger la facture en PDF"
                            className="px-2"
                            disabled={exportingId === `${inv.id}-pdf`}
                            onClick={() => handleExportInvoice(inv, 'pdf', selectedSession)}
                          >
                            <FileType className="w-4 h-4 text-red-600" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            title="Télécharger la facture en Word (.doc)"
                            className="px-2"
                            disabled={exportingId === `${inv.id}-word`}
                            onClick={() => handleExportInvoice(inv, 'word', selectedSession)}
                          >
                            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter className="flex justify-between">
            <div className="flex gap-2">
              {selectedSession.status === 'open' && (
                <Button variant="outline" size="sm" onClick={() => handleMarkReadyToBill(selectedSession.id)}>
                  Marquer prêt à facturer
                </Button>
              )}
              {selectedSession.status !== 'closed' && (
                <Button variant="outline" size="sm" className="text-slate-600" onClick={() => handleCloseSession(selectedSession.id)}>
                  Clôturer session
                </Button>
              )}
            </div>
            <Button variant="outline" onClick={() => setIsTimelineOpen(false)}>
              Fermer
            </Button>
          </ModalFooter>
        </Modal>
      )}

      {/* Modal Confirmation Génération Facture */}
      {isGenerateInvoiceOpen && selectedSession && (
        <ConfirmModal
          isOpen={isGenerateInvoiceOpen}
          onClose={() => setIsGenerateInvoiceOpen(false)}
          onConfirm={handleGenerateInvoice}
          title="Générer la facture"
          message={`Êtes-vous sûr de vouloir générer la facture pour la session ${selectedSession.session_number} ? Tous les actes en attente seront regroupés.`}
          confirmText={generatingInvoice ? "Génération..." : "Générer la facture"}
          confirmVariant="primary"
        />
      )}
      {/* Modal Confirmation Suppression */}
      {isDeleteOpen && sessionToDelete && (
        <ConfirmModal
          isOpen={isDeleteOpen}
          onClose={() => { setIsDeleteOpen(false); setSessionToDelete(null); }}
          onConfirm={handleDeleteSession}
          title="Supprimer la session"
          message={`Êtes-vous sûr de vouloir supprimer définitivement la session ${sessionToDelete.session_number} ? Cette action est irréversible.`}
          confirmText={deleting ? 'Suppression...' : 'Supprimer'}
          confirmVariant="danger"
        />
      )}

      {/* Modal Export de facture — choix du format (PDF / Word) */}
      {exportSession && (
        <Modal
          isOpen={Boolean(exportSession)}
          onClose={() => setExportSession(null)}
          title={`Exporter la facture — Session ${exportSession.session_number}`}
          size="md"
        >
          <ModalBody>
            <p className="text-sm text-slate-500 mb-4">
              Choisissez le format de téléchargement de la facture.
            </p>
            <div className="space-y-3">
              {(exportSession.invoices || []).map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-mono text-sm font-bold text-slate-800">
                        {inv.invoice_number || `Facture #${inv.id}`}
                      </div>
                      <div className="text-xs text-slate-500">
                        Total : {Number(inv.total_amount || 0).toLocaleString('fr-FR')} {devise || 'Ar'}
                        {' · '}Payé : {Number(inv.paid_amount || 0).toLocaleString('fr-FR')} {devise || 'Ar'}
                      </div>
                    </div>
                    <Badge variant="outline">{inv.status}</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2"
                      disabled={exportingId === `${inv.id}-pdf`}
                      onClick={() => handleExportInvoice(inv, 'pdf', exportSession)}
                    >
                      <FileType className="h-4 w-4 text-red-600" />
                      Document PDF (.pdf)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2"
                      disabled={exportingId === `${inv.id}-word`}
                      onClick={() => handleExportInvoice(inv, 'word', exportSession)}
                    >
                      <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                      Document Word (.doc)
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ModalBody>
          <ModalFooter className="justify-end">
            <Button variant="outline" onClick={() => setExportSession(null)}>
              Fermer
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
  );
}
