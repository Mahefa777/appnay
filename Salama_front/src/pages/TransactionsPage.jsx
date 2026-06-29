import { useState, useEffect, useCallback, useRef } from 'react';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalBody } from '../components/ui/Modal.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import { Search, ChevronLeft, ChevronRight, DollarSign, FileText, ArrowUpCircle, AlertTriangle, Eye } from 'lucide-react';

const STATUS_LABELS = {
  draft: 'Brouillon', sent: 'Envoyée', paid: 'Payée', overdue: 'En retard',
  cancelled: 'Annulée', pending: 'En attente', completed: 'Complété',
  failed: 'Échoué', refunded: 'Remboursé', paye: 'Payé', impaye: 'Impayé',
};

const STATUS_VARIANTS = {
  draft: 'default', sent: 'info', paid: 'success', overdue: 'destructive',
  cancelled: 'default', pending: 'warning', completed: 'success',
  failed: 'destructive', refunded: 'info', paye: 'success', impaye: 'destructive',
};

const METHOD_LABELS = {
  cash: 'Espèces', credit_card: 'Carte bancaire',
  bank_transfer: 'Virement', insurance: 'Assurance', mobile_money: 'Mobile Money',
};

const TYPE_CONFIG = {
  invoice: { label: 'Facture', variant: 'primary' },
  payment: { label: 'Paiement', variant: 'info' },
  consultation: { label: 'Consultation', variant: 'secondary' },
};

function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default function TransactionsPage() {
  const { devise } = useSettings();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const debouncedSearch = useDebounce(search, 500);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (typeFilter) params.type = typeFilter;
      if (statusFilter) params.status = statusFilter;
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await apiService.getAdminTransactions(params);
      if (res.success) {
        setTransactions(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } else {
        toast.error(res.message || 'Erreur de chargement');
      }
    } catch {
      toast.error('Erreur de chargement des transactions');
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, statusFilter, debouncedSearch]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await apiService.getAdminTransactionStats();
      if (res.success && res.data) setStats(res.data);
    } catch {}
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);
  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { setPage(1); }, [typeFilter, statusFilter]);

  const openDetail = async (tx) => {
    if (tx.type === 'invoice') {
      setDetailLoading(true);
      setDetailModal({ type: 'invoice', id: tx.id, data: null });
      try {
        const res = await apiService.getAdminInvoiceDetail(tx.id);
        if (res.success) {
          setDetailModal({ type: 'invoice', id: tx.id, data: res.data });
        }
      } catch {} finally {
        setDetailLoading(false);
      }
    } else {
      setDetailModal({ type: tx.type, id: tx.id, data: tx });
    }
  };

  const exportData = transactions.map(tx => ({
    Type: TYPE_CONFIG[tx.type]?.label || tx.type,
    Référence: tx.reference,
    Patient: tx.patient_nom,
    Montant: tx.montant,
    Payé: tx.montant_paye ?? 'N/A',
    Reste: tx.reste ?? 'N/A',
    Méthode: tx.methode ? (METHOD_LABELS[tx.methode] || tx.methode) : 'N/A',
    Statut: STATUS_LABELS[tx.status] || tx.status,
    Date: tx.date,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mouvements financiers</h1>
          <p className="text-sm text-gray-500 mt-1">
            {pagination.total} transaction(s) — Tous les mouvements financiers du centre
          </p>
        </div>
        <ExportButton
          data={exportData}
          fileName="mouvements-financiers"
          title="Mouvements Financiers"
          variant="outline"
          size="sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-100"><DollarSign className="h-5 w-5 text-teal-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Revenu total</p>
               <p className="text-lg font-bold text-gray-900">{stats?.total_revenue?.toLocaleString('fr-FR') ?? '—'} {devise}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100"><FileText className="h-5 w-5 text-blue-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Factures</p>
              <p className="text-lg font-bold text-gray-900">{stats?.total_invoices ?? '—'}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100"><ArrowUpCircle className="h-5 w-5 text-amber-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Impayé</p>
               <p className="text-lg font-bold text-gray-900">{stats?.pending_amount?.toLocaleString('fr-FR') ?? '—'} {devise}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100"><AlertTriangle className="h-5 w-5 text-red-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">En retard</p>
               <p className="text-lg font-bold text-gray-900">{stats?.overdue_amount?.toLocaleString('fr-FR') ?? '—'} {devise}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                placeholder="Rechercher par patient, référence..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">Tous les types</option>
              <option value="invoice">Factures</option>
              <option value="payment">Paiements</option>
              <option value="consultation">Consultations</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">Tous les statuts</option>
              <option value="draft">Brouillon</option>
              <option value="sent">Envoyée</option>
              <option value="paid">Payée</option>
              <option value="overdue">En retard</option>
              <option value="cancelled">Annulée</option>
              <option value="pending">En attente</option>
              <option value="completed">Complété</option>
              <option value="failed">Échoué</option>
              <option value="refunded">Remboursé</option>
              <option value="paye">Payé</option>
              <option value="impaye">Impayé</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Référence</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Patient</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Montant</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Payé</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Reste</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Méthode</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Statut</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Détail</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10} className="text-center py-12 text-gray-500">
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-teal-600" />
                        Chargement...
                      </div>
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-12 text-gray-500">Aucune transaction trouvée</td>
                  </tr>
                ) : (
                  transactions.map((tx, idx) => {
                    const cfg = TYPE_CONFIG[tx.type] || { label: tx.type, variant: 'default' };
                    return (
                      <tr key={`${tx.type}-${tx.id}-${idx}`} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3"><Badge variant={cfg.variant}>{cfg.label}</Badge></td>
                        <td className="px-4 py-3 font-medium text-gray-900">{tx.reference}</td>
                        <td className="px-4 py-3 text-gray-700">{tx.patient_nom}</td>
                        <td className="px-4 py-3 text-right font-medium text-gray-900">{tx.montant?.toLocaleString('fr-FR') ?? '—'}</td>
                        <td className="px-4 py-3 text-right text-gray-700">{tx.montant_paye != null ? tx.montant_paye.toLocaleString('fr-FR') : '—'}</td>
                        <td className="px-4 py-3 text-right text-gray-700">
                          {tx.reste != null ? (
                            <span className={tx.reste > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>{tx.reste.toLocaleString('fr-FR')}</span>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-700">{tx.methode ? (METHOD_LABELS[tx.methode] || tx.methode) : '—'}</td>
                        <td className="px-4 py-3">
                          <Badge variant={STATUS_VARIANTS[tx.status] || 'default'}>{STATUS_LABELS[tx.status] || tx.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{tx.date}</td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => openDetail(tx)} className="p-1.5 rounded-md text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors" title="Voir détail">
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <span className="text-sm text-gray-500">Page {pagination.current_page} sur {pagination.last_page} ({pagination.total} transaction(s))</span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}
                className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-30 disabled:cursor-not-allowed">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))} disabled={page >= pagination.last_page}
                className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-30 disabled:cursor-not-allowed">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Détail de la transaction" size="lg">
        <ModalBody>
          {detailLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600" />
            </div>
          ) : detailModal?.type === 'invoice' && detailModal?.data ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-gray-500">Facture</p><p className="font-medium">{detailModal.data.invoice_number}</p></div>
                <div><p className="text-xs text-gray-500">Patient</p><p className="font-medium">{detailModal.data.patient?.nom_complet || 'N/A'}</p></div>
                <div><p className="text-xs text-gray-500">Date facture</p><p className="font-medium">{detailModal.data.invoice_date ? new Date(detailModal.data.invoice_date).toLocaleDateString('fr-FR') : 'N/A'}</p></div>
                <div><p className="text-xs text-gray-500">Échéance</p><p className="font-medium">{detailModal.data.due_date ? new Date(detailModal.data.due_date).toLocaleDateString('fr-FR') : 'N/A'}</p></div>
                <div><p className="text-xs text-gray-500">Total</p><p className="font-medium">{detailModal.data.total_amount?.toLocaleString('fr-FR')} {devise}</p></div>
                <div><p className="text-xs text-gray-500">Payé</p><p className="font-medium text-green-600">{detailModal.data.paid_amount?.toLocaleString('fr-FR')} {devise}</p></div>
                <div><p className="text-xs text-gray-500">Reste</p><p className="font-medium text-red-600">{detailModal.data.remaining_amount?.toLocaleString('fr-FR')} {devise}</p></div>
                <div><p className="text-xs text-gray-500">Statut</p><p><Badge variant={STATUS_VARIANTS[detailModal.data.status] || 'default'}>{STATUS_LABELS[detailModal.data.status] || detailModal.data.status}</Badge></p></div>
              </div>
              {detailModal.data.items && detailModal.data.items.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Articles</h4>
                  <table className="w-full text-xs">
                    <thead><tr className="border-b text-gray-500">
                      <th className="text-left py-1">Description</th>
                      <th className="text-right py-1">Qté</th>
                      <th className="text-right py-1">Prix unit.</th>
                      <th className="text-right py-1">Total</th>
                    </tr></thead>
                    <tbody>
                      {detailModal.data.items.map((item, i) => (
                        <tr key={i} className="border-b border-gray-50">
                          <td className="py-1">{item.description || item.name || 'Article'}</td>
                          <td className="text-right py-1">{item.quantity || item.qty || 1}</td>
                          <td className="text-right py-1">{Number(item.unit_price || item.price || 0).toLocaleString('fr-FR')}</td>
                          <td className="text-right py-1 font-medium">{(Number(item.quantity || item.qty || 1) * Number(item.unit_price || item.price || 0)).toLocaleString('fr-FR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {detailModal.data.payments && detailModal.data.payments.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Paiements ({detailModal.data.payments.length})</h4>
                  <div className="space-y-2">
                    {detailModal.data.payments.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <div>
                          <span className="font-medium">{p.amount?.toLocaleString('fr-FR')} {devise}</span>
                          <span className="text-gray-500 ml-2">{METHOD_LABELS[p.payment_method] || p.payment_method}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={STATUS_VARIANTS[p.status] || 'default'}>{STATUS_LABELS[p.status] || p.status}</Badge>
                          <span className="text-xs text-gray-400">{p.payment_date ? new Date(p.payment_date).toLocaleDateString('fr-FR') : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailModal.data.notes && (
                <div><p className="text-xs text-gray-500">Notes</p><p className="text-sm text-gray-700">{detailModal.data.notes}</p></div>
              )}
            </div>
          ) : detailModal?.data ? (
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-xs text-gray-500">Type</p><p className="font-medium">{TYPE_CONFIG[detailModal.data.type]?.label || detailModal.data.type}</p></div>
              <div><p className="text-xs text-gray-500">Référence</p><p className="font-medium">{detailModal.data.reference}</p></div>
              <div><p className="text-xs text-gray-500">Patient</p><p className="font-medium">{detailModal.data.patient_nom}</p></div>
              <div><p className="text-xs text-gray-500">Montant</p><p className="font-medium">{detailModal.data.montant?.toLocaleString('fr-FR')} {devise}</p></div>
              <div><p className="text-xs text-gray-500">Statut</p><p><Badge variant={STATUS_VARIANTS[detailModal.data.status] || 'default'}>{STATUS_LABELS[detailModal.data.status] || detailModal.data.status}</Badge></p></div>
              <div><p className="text-xs text-gray-500">Date</p><p className="font-medium">{detailModal.data.date}</p></div>
            </div>
          ) : null}
        </ModalBody>
      </Modal>
    </div>
  );
}
