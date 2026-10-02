import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import { Plus, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import PatientSearchInput, { SelectedPatientBadge } from '../components/PatientSearchInput.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';

const STATUS_LABELS = { completed: 'Complété', pending: 'En attente', failed: 'Échoué', refunded: 'Remboursé' };
const STATUS_VARIANTS = { completed: 'success', pending: 'warning', failed: 'destructive', refunded: 'info' };
const METHOD_LABELS = {
  cash: 'Espèces', credit_card: 'Carte bancaire',
  bank_transfer: 'Virement', insurance: 'Assurance', mobile_money: 'Mobile Money',
};

const initialForm = {
  invoice_id: '', patient_id: '', amount: '', payment_date: new Date().toISOString().slice(0, 16),
  payment_method: 'cash', transaction_reference: '', status: 'completed', notes: '',
};

export default function PaymentsPage() {
  const { devise } = useSettings();
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await apiService.getPayments(params);
      if (res.success) {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPayments(data);
        const pagination = res.data?.pagination || res.pagination || {};
        if (pagination.last_page) setTotalPages(pagination.last_page);
        if (pagination.total) setTotal(pagination.total);
        if (!res.data?.pagination && !res.pagination && Array.isArray(res.data?.data)) {
          setTotalPages(res.data.last_page || 1);
          setTotal(res.data.total || data.length);
        }
      }
    } catch {} finally { setLoading(false); }
  }, [page, search, statusFilter]);

  // Debounce search: reset to page 1 when search/filters change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const fetchInvoices = useCallback(async () => {
    try {
      const res = await apiService.get('/invoices');
      if (res.success) setInvoices(Array.isArray(res.data) ? res.data : []);
    } catch {}
  }, []);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);
  useEffect(() => { if (showModal) fetchInvoices(); }, [showModal, fetchInvoices]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Sélection d'un patient existant
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setForm((prev) => ({ ...prev, patient_id: patient.id }));
  };

  const handlePatientClear = () => {
    setSelectedPatient(null);
    setForm((prev) => ({ ...prev, patient_id: '' }));
  };

  // La facture détermine le patient : on aligne le patient sélectionné dessus
  const handleInvoiceChange = (invoiceId) => {
    const invoice = invoices.find((inv) => String(inv.id) === String(invoiceId));
    handleChange('invoice_id', invoiceId);
    if (invoice?.patient_id) {
      setForm((prev) => ({ ...prev, patient_id: invoice.patient_id }));
      setSelectedPatient(invoice.patient || null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.invoice_id) newErrors.invoice_id = 'La facture est obligatoire';
    if (!form.patient_id?.toString().trim()) newErrors.patient_id = 'Le patient est obligatoire';
    if (!form.amount?.toString().trim()) newErrors.amount = 'Le montant est obligatoire';
    if (!form.payment_date) newErrors.payment_date = 'La date de paiement est obligatoire';
    if (!form.payment_method) newErrors.payment_method = 'La méthode est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    setFormErrors({});
    setSubmitting(true);
    try {
      const res = await apiService.createPayment(form);
      if (res.success) {
        toast.success('Paiement enregistré');
        setShowModal(false);
        setForm(initialForm);
        setSelectedPatient(null);
        fetchPayments();
      } else {
        toast.error(res.message || 'Erreur');
      }
    } catch { toast.error('Erreur lors de l\'enregistrement'); } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try {
      const res = await apiService.deletePayment(id);
      if (res.success || res.status === 204) {
        toast.success('Paiement supprimé');
        setConfirmDelete(null);
        fetchPayments();
      } else {
        toast.error(res.message || 'Erreur de suppression');
      }
    } catch { toast.error('Erreur de suppression'); }
  };

  const openCreate = () => {
    setForm(initialForm);
    setFormErrors({});
    setSelectedPatient(null);
    setShowModal(true);
  };

  const exportData = payments.map(p => ({
    Référence: p.transaction_reference || `PAY-${String(p.id).padStart(5, '0')}`,
    Patient: p.patient?.nom_complet || p.invoice?.patient?.nom_complet || 'N/A',
    Montant: p.amount,
    Méthode: METHOD_LABELS[p.payment_method] || p.payment_method,
    Statut: STATUS_LABELS[p.status] || p.status,
    Date: p.payment_date ? new Date(p.payment_date).toLocaleDateString('fr-FR') : '',
    Notes: p.notes || '',
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paiements</h1>
          <p className="text-sm text-gray-500 mt-1">Gestion des paiements — {total} paiement(s)</p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={exportData} fileName="paiements" title="Paiements" variant="outline" size="sm" />
          <Button onClick={openCreate} className="bg-teal-600 hover:bg-teal-700 text-white">
            <Plus className="h-4 w-4 mr-2" /> Nouveau paiement
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Rechercher patient/réf..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">Tous les statuts</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Réf.</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Patient</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Montant</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Méthode</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Statut</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-500">
                    <Spinner size={20} className="mx-auto" />
                  </td></tr>
                ) : payments.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-500">Aucun paiement</td></tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{p.transaction_reference || `PAY-${String(p.id).padStart(5, '0')}`}</td>
                      <td className="px-4 py-3 text-gray-700">{p.patient?.nom_complet || p.invoice?.patient?.nom_complet || 'N/A'}</td>
                      <td className="px-4 py-3 text-right font-medium">{p.amount?.toLocaleString('fr-FR')} {devise}</td>
                      <td className="px-4 py-3">{METHOD_LABELS[p.payment_method] || p.payment_method}</td>
                      <td className="px-4 py-3"><Badge variant={STATUS_VARIANTS[p.status] || 'default'}>{STATUS_LABELS[p.status] || p.status}</Badge></td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{p.payment_date ? new Date(p.payment_date).toLocaleDateString('fr-FR') : '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setConfirmDelete(p)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Supprimer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">Affichage de {((page-1)*20)+1} à {Math.min(page*20, total)} sur {total} paiements</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              className="p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-gray-700 font-medium">Page {page} sur {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
              className="p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nouveau paiement" size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Facture <span className="text-red-500">*</span></Label>
                <select value={form.invoice_id} onChange={(e) => handleInvoiceChange(e.target.value)}
                  className={"w-full h-10 rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" + (formErrors.invoice_id ? ' border-red-500' : ' border-gray-300')}>
                  <option value="">Sélectionner une facture</option>
                  {invoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>{inv.invoice_number} — {inv.patient?.nom_complet || 'N/A'} ({inv.total_amount?.toLocaleString('fr-FR')} {devise})</option>
                  ))}
                </select>
                {formErrors.invoice_id && <p className="text-red-500 text-sm mt-1">{formErrors.invoice_id}</p>}
              </div>
              <div className="col-span-2">
                <PatientSearchInput
                  onPatientSelect={handlePatientSelect}
                  onPatientClear={handlePatientClear}
                  loading={submitting}
                  label="Rechercher un patient existant"
                  placeholder="Rechercher par nom, prénom ou téléphone..."
                />
                {selectedPatient && (
                  <div className="mt-3">
                    <SelectedPatientBadge
                      patient={selectedPatient}
                      onClear={handlePatientClear}
                      loading={submitting}
                      hint="Patient rattaché à ce paiement"
                    />
                  </div>
                )}
                {formErrors.patient_id && <p className="text-red-500 text-sm mt-1">{formErrors.patient_id}</p>}
              </div>
              <div>
                <Label>Patient ID <span className="text-red-500">*</span></Label>
                <Input type="number" value={form.patient_id} onChange={(e) => handleChange('patient_id', e.target.value)} className={formErrors.patient_id ? 'border-red-500' : ''} />
                {formErrors.patient_id && <p className="text-red-500 text-sm mt-1">{formErrors.patient_id}</p>}
              </div>
              <div>
                <Label>Montant <span className="text-red-500">*</span></Label>
                <Input type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => handleChange('amount', e.target.value)} className={formErrors.amount ? 'border-red-500' : ''} />
                {formErrors.amount && <p className="text-red-500 text-sm mt-1">{formErrors.amount}</p>}
              </div>
              <div>
                <Label>Date de paiement <span className="text-red-500">*</span></Label>
                <Input type="datetime-local" value={form.payment_date} onChange={(e) => handleChange('payment_date', e.target.value)} className={formErrors.payment_date ? 'border-red-500' : ''} />
                {formErrors.payment_date && <p className="text-red-500 text-sm mt-1">{formErrors.payment_date}</p>}
              </div>
              <div>
                <Label>Méthode <span className="text-red-500">*</span></Label>
                <select value={form.payment_method} onChange={(e) => handleChange('payment_method', e.target.value)}
                  className={"w-full h-10 rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" + (formErrors.payment_method ? ' border-red-500' : ' border-gray-300')}>
                  {Object.entries(METHOD_LABELS).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
                </select>
                {formErrors.payment_method && <p className="text-red-500 text-sm mt-1">{formErrors.payment_method}</p>}
              </div>
              <div>
                <Label>Référence transaction</Label>
                <Input value={form.transaction_reference} onChange={(e) => handleChange('transaction_reference', e.target.value)} />
              </div>
              <div>
                <Label>Statut</Label>
                <select value={form.status} onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
                </select>
              </div>
              <div className="col-span-2">
                <Label>Notes</Label>
                <textarea value={form.notes} onChange={(e) => handleChange('notes', e.target.value)} rows={2}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
              <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">
                Enregistrer
              </Button>
            </div>
          </ModalFooter>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)}
        onConfirm={() => handleDelete(confirmDelete.id)}
        title="Supprimer le paiement"
        message={`Supprimer le paiement de ${confirmDelete?.amount?.toLocaleString('fr-FR')} ${devise} ? Cette action est réversible.`}
        confirmText="Supprimer"
      />
    </div>
  );
}
