import { useState, useEffect, useCallback, useMemo } from 'react';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalBody } from '../components/ui/Modal.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '../components/ui/DropdownMenu.jsx';
import { exportInvoiceToWord, exportInvoiceToPdf } from '../lib/exportInvoice.js';
import { toast } from 'sonner';
import { Search, ChevronLeft, ChevronRight, DollarSign, FileText, ArrowUpCircle, AlertTriangle, Eye, Calendar, X, Download, FileType, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { Spinner } from '../components/ui/Spinner.jsx';

const STATUS_LABELS = {
  draft: 'Brouillon', sent: 'Envoyee', paid: 'Payee', overdue: 'En retard',
  cancelled: 'Annulee', pending: 'En attente', completed: 'Complete',
  failed: 'Echoue', refunded: 'Rembourse', paye: 'Paye', recu: 'Recu',
  non_paye: 'Non paye', impaye: 'Impaye',
};

const STATUS_VARIANTS = {
  draft: 'default', sent: 'info', paid: 'success', overdue: 'destructive',
  cancelled: 'default', pending: 'warning', completed: 'success',
  failed: 'destructive', refunded: 'info', paye: 'success', recu: 'info',
  non_paye: 'destructive', impaye: 'destructive',
};

const METHOD_LABELS = {
  cash: 'Especes', credit_card: 'Carte bancaire',
  bank_transfer: 'Virement', insurance: 'Assurance', mobile_money: 'Mobile Money',
};

const TYPE_CONFIG = {
  invoice:           { label: 'Facture',           variant: 'primary' },
  payment:           { label: 'Paiement',          variant: 'info' },
  consultation:      { label: 'Consultation',      variant: 'secondary' },
  analyse:           { label: 'Analyse',           variant: 'teal' },
  hospitalisation:   { label: 'Hospitalisation',   variant: 'purple' },
  pharmacie:         { label: 'Pharmacie',         variant: 'orange' },
  planning_familial: { label: 'Planning Fam.',     variant: 'pink' },
};

const PERIODS = [
  { value: 'today',  label: "Aujourd'hui" },
  { value: 'week',   label: 'Cette semaine' },
  { value: 'month',  label: 'Ce mois' },
  { value: 'custom', label: 'Personnalise' },
  { value: '',       label: 'Tout voir' },
];

function toLocalDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPeriodDates(period) {
  const today = new Date();
  if (period === 'today') {
    const d = toLocalDateStr(today);
    return { date_from: d, date_to: d };
  }
  if (period === 'week') {
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
    return { date_from: toLocalDateStr(monday), date_to: toLocalDateStr(today) };
  }
  if (period === 'month') {
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    return { date_from: toLocalDateStr(firstDay), date_to: toLocalDateStr(today) };
  }
  return { date_from: '', date_to: '' };
}

export default function TransactionsPage() {
  const { devise, settings } = useSettings();

  // Filtres
  const [period, setPeriod]         = useState('today');
  const [customFrom, setCustomFrom] = useState(() => toLocalDateStr(new Date()));
  const [customTo, setCustomTo]     = useState(() => toLocalDateStr(new Date()));
  const [typeFilter, setTypeFilter]     = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch]             = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Pagination & donnees
  const [page, setPage]                 = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination]     = useState({ current_page: 1, last_page: 1, total: 0, per_page: 20 });
  const [loading, setLoading]           = useState(false);

  // Modale detail facture
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loadingDetail, setLoadingDetail]     = useState(false);

  // Modale detail generique
  const [selectedTx, setSelectedTx]           = useState(null);

  // Debounce recherche (300ms)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Calcul des dates effectives selon la periode choisie
  const { effectiveFrom, effectiveTo } = useMemo(() => {
    if (period === 'custom') {
      return { effectiveFrom: customFrom, effectiveTo: customTo };
    }
    const { date_from, date_to } = getPeriodDates(period);
    return { effectiveFrom: date_from, effectiveTo: date_to };
  }, [period, customFrom, customTo]);

  // Reinitialiser la page si les filtres changent
  useEffect(() => {
    setPage(1);
  }, [period, customFrom, customTo, typeFilter, statusFilter, debouncedSearch]);

  // Chargement des transactions
  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: 20,
        type:      typeFilter      || undefined,
        status:    statusFilter    || undefined,
        search:    debouncedSearch || undefined,
        date_from: effectiveFrom   || undefined,
        date_to:   effectiveTo     || undefined,
      };
      const res = await apiService.getAdminTransactions(params);
      if (res.success) {
        setTransactions(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } else {
        toast.error(res.message || 'Erreur lors du chargement des transactions');
      }
    } catch {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, statusFilter, debouncedSearch, effectiveFrom, effectiveTo]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Statistiques locales calculees sur la liste filtree
  const localStats = useMemo(() => {
    let totalMontant = 0;
    let totalPaye = 0;
    let totalReste = 0;

    transactions.forEach(tx => {
      const m = Number(tx.montant) || 0;
      totalMontant += m;

      if (tx.type === 'payment') {
        totalPaye += m;
      } else if (tx.montant_paye !== null && tx.montant_paye !== undefined) {
        totalPaye += Number(tx.montant_paye) || 0;
        totalReste += Number(tx.reste) || 0;
      } else if (tx.status === 'paid' || tx.status === 'paye' || tx.status === 'completed') {
        totalPaye += m;
      } else {
        totalReste += m;
      }
    });

    return { totalMontant, totalPaye, totalReste, nb: pagination.total };
  }, [transactions, pagination.total]);

  // Ouvrir le detail
  const handleDetail = async (tx) => {
    if (tx.type === 'invoice') {
      setLoadingDetail(true);
      setSelectedInvoice({ id: tx.id, invoice_number: tx.reference, loading: true });
      try {
        const res = await apiService.getAdminInvoiceDetail(tx.id);
        if (res.success) setSelectedInvoice(res.data);
        else toast.error('Impossible de charger le detail de la facture');
      } catch {
        toast.error('Erreur de chargement');
      } finally {
        setLoadingDetail(false);
      }
    } else {
      setSelectedTx(tx);
    }
  };

  // Mettre à jour le statut de paiement d'une transaction
  const handleUpdatePaymentStatus = async (tx, newStatut) => {
    try {
      const res = await apiService.updateTransactionPaymentStatus(tx.id, {
        type: tx.type,
        statut: newStatut,
      });
      if (res.success) {
        toast.success('Statut de paiement mis à jour');

        // Mise à jour immédiate de l'état local pour que montant_paye / reste soient corrects
        const isPaye = newStatut === 'paye';
        const m = Number(tx.montant) || 0;
        setTransactions(prev => prev.map(t => {
          if (t.id === tx.id && t.type === tx.type) {
            return {
              ...t,
              status: newStatut,
              montant_paye: isPaye ? m : (t.montant_paye ?? 0),
              reste: isPaye ? 0 : (t.reste ?? m),
            };
          }
          return t;
        }));

        loadTransactions();
      } else {
        toast.error(res.message || 'Erreur lors de la mise à jour du statut');
      }
    } catch {
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Export de la facture affichée dans la modale de détail
  const handleExportInvoice = (format) => {
    if (!selectedInvoice) return;
    try {
      if (format === 'word') {
        exportInvoiceToWord(selectedInvoice, settings);
        toast.success(`Facture ${selectedInvoice.invoice_number} exportée en Word`);
      } else {
        exportInvoiceToPdf(selectedInvoice, settings);
        toast.success(`Facture ${selectedInvoice.invoice_number} exportée en PDF`);
      }
    } catch (err) {
      console.error(`Erreur export ${format}:`, err);
      toast.error(`Erreur lors de l'exportation de la facture en ${format === 'word' ? 'Word' : 'PDF'}`);
    }
  };

  const periodLabel = {
    today:  "Aujourd'hui",
    week:   'Cette semaine',
    month:  'Ce mois',
    custom: effectiveFrom && effectiveTo ? `Du ${effectiveFrom} au ${effectiveTo}` : 'Personnalise',
    '':     'Toutes les dates',
  }[period] || '';

  const exportData = transactions.map(tx => ({
    Type:      TYPE_CONFIG[tx.type]?.label || tx.type,
    Reference: tx.reference,
    Patient:   tx.patient_nom,
    Montant:   tx.montant,
    Paye:      tx.montant_paye ?? 'N/A',
    Reste:     tx.reste ?? 'N/A',
    Methode:   tx.methode ? (METHOD_LABELS[tx.methode] || tx.methode) : 'N/A',
    Statut:    STATUS_LABELS[tx.status] || tx.status,
    Date:      tx.date,
    Notes:     tx.notes || '',
  }));

  const handleReset = () => {
    setSearch(''); setTypeFilter(''); setStatusFilter('');
    setPeriod('today');
    setCustomFrom(toLocalDateStr(new Date()));
    setCustomTo(toLocalDateStr(new Date()));
    setPage(1);
  };

  const hasActiveFilter = search || typeFilter || statusFilter || period !== 'today';

  // Lignes de la facture affichée. L'API sérialise la relation en snake_case
  // (`invoice_items`) ; on accepte aussi `invoiceItems` et l'ancienne colonne
  // JSON `items`. Sans ce repli, la table resterait vide : InvoiceService
  // renseigne `invoice_items` et laisse `items` à null.
  const detailInvoiceItems =
    Array.isArray(selectedInvoice?.invoice_items) && selectedInvoice.invoice_items.length
      ? selectedInvoice.invoice_items
      : (Array.isArray(selectedInvoice?.invoiceItems) && selectedInvoice.invoiceItems.length
          ? selectedInvoice.invoiceItems
          : (Array.isArray(selectedInvoice?.items) ? selectedInvoice.items : []));

  return (
    <div className="space-y-6">

      {/* En-tete */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mouvements financiers</h1>
          <p className="text-sm text-gray-500 mt-1">
            {pagination.total} transaction(s) {'- '}
            <span className="font-medium text-teal-700">{periodLabel}</span>
          </p>
        </div>
        <ExportButton data={exportData} fileName="mouvements-financiers" title="Mouvements Financiers" variant="outline" size="sm" />
      </div>

      {/* Filtre de periode */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
              <span className="text-sm font-medium text-gray-600 shrink-0">Periode :</span>
              <div className="flex gap-1.5 flex-wrap">
                {PERIODS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => setPeriod(p.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      period === p.value
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-teal-50 hover:text-teal-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            {period === 'custom' && (
              <div className="flex items-center gap-3 flex-wrap pl-6">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-500 font-medium">Du</label>
                  <input type="date" value={customFrom} max={customTo}
                    onChange={e => setCustomFrom(e.target.value)}
                    className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-500 font-medium">Au</label>
                  <input type="date" value={customTo} min={customFrom}
                    onChange={e => setCustomTo(e.target.value)}
                    className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cartes stats dynamiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-teal-500">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-100"><DollarSign className="h-5 w-5 text-teal-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Total {period === 'today' ? 'du jour' : 'periode'}</p>
              <p className="text-lg font-bold text-gray-900">{localStats.totalMontant.toLocaleString('fr-FR')} {devise}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100"><ArrowUpCircle className="h-5 w-5 text-green-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Paye / Encaisse</p>
              <p className="text-lg font-bold text-green-700">{localStats.totalPaye.toLocaleString('fr-FR')} {devise}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100"><AlertTriangle className="h-5 w-5 text-red-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Reste a percevoir</p>
              <p className="text-lg font-bold text-red-600">{localStats.totalReste.toLocaleString('fr-FR')} {devise}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100"><FileText className="h-5 w-5 text-blue-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Transactions</p>
              <p className="text-lg font-bold text-gray-900">{loading ? '...' : localStats.nb}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tableau */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input placeholder="Rechercher par patient, reference, acte..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">Tous les types</option>
              <option value="invoice">Factures</option>
              <option value="payment">Paiements</option>
              <option value="consultation">Consultations</option>
              <option value="analyse">Analyses</option>
              <option value="hospitalisation">Hospitalisations</option>
              <option value="pharmacie">Pharmacie</option>
              <option value="planning_familial">Planning Familial</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">Tous les statuts</option>
              <option value="paye">Paye / Regle</option>
              <option value="recu">Recu</option>
              <option value="non_paye">Non paye / En attente</option>
              <option value="impaye">Impaye</option>
              <option value="sent">Envoyee</option>
              <option value="draft">Brouillon</option>
              <option value="overdue">En retard</option>
              <option value="cancelled">Annulee</option>
            </select>
            {hasActiveFilter && (
              <button onClick={handleReset} title="Reinitialiser les filtres"
                className="h-10 px-3 rounded-md border border-gray-300 text-gray-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition-colors flex items-center gap-1.5 text-sm">
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Reinitialiser</span>
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Reference</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Patient</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Montant</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Paye</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Reste</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Statut</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600 min-w-[120px]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={11} className="text-center py-12 text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner size={20} />
                      Chargement des mouvements...
                    </div>
                  </td></tr>
                ) : transactions.length === 0 ? (
                  <tr><td colSpan={11} className="text-center py-12 text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Calendar className="h-8 w-8 text-gray-300" />
                      <span>Aucun mouvement financier trouve pour {periodLabel}</span>
                    </div>
                  </td></tr>
                ) : transactions.map((tx, idx) => {
                  const cfg = TYPE_CONFIG[tx.type] || { label: tx.type, variant: 'default' };
                  return (
                    <tr key={`${tx.type}-${tx.id}-${idx}`} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{tx.reference}</td>
                      <td className="px-4 py-3 text-gray-700 font-medium">
                        {tx.patient_nom}
                        {tx.notes && <p className="text-xs text-gray-400 font-normal truncate max-w-xs">{tx.notes}</p>}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-900 whitespace-nowrap">
                        {Number(tx.montant).toLocaleString('fr-FR')} {devise}
                      </td>
                      <td className="px-4 py-3 text-right text-green-700 font-medium whitespace-nowrap">
                        {tx.montant_paye !== null && tx.montant_paye !== undefined
                          ? `${Number(tx.montant_paye).toLocaleString('fr-FR')} ${devise}`
                          : '-'}
                      </td>
                      <td className="px-4 py-3 text-right text-red-600 font-medium whitespace-nowrap">
                        {tx.reste !== null && tx.reste !== undefined
                          ? `${Number(tx.reste).toLocaleString('fr-FR')} ${devise}`
                          : '-'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant={STATUS_VARIANTS[tx.status] || 'default'}>
                          {STATUS_LABELS[tx.status] || tx.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{tx.date}</td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <button onClick={() => handleDetail(tx)}
                          className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-teal-700 transition-colors" title="Voir les details">
                          <Eye className="h-4 w-4" />
                        </button>                      
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-0" title="Changer le statut de paiement">
                              <RefreshCw className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleUpdatePaymentStatus(tx, 'paye')}>
                              Marquer comme Payé
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdatePaymentStatus(tx, 'non_paye')}>
                              Marquer comme Non payé
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm">
              <span className="text-gray-500">
                Page {pagination.current_page} sur {pagination.last_page} ({pagination.total} resultats)
              </span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                  className="px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 disabled:opacity-40 hover:bg-gray-50 flex items-center gap-1">
                  <ChevronLeft className="h-4 w-4" /> Precedent
                </button>
                <button onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))} disabled={page >= pagination.last_page}
                  className="px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 disabled:opacity-40 hover:bg-gray-50 flex items-center gap-1">
                  Suivant <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modale detail Facture */}
      {selectedInvoice && (
        <Modal isOpen={Boolean(selectedInvoice)} onClose={() => setSelectedInvoice(null)} title={`Detail de la Facture : ${selectedInvoice.invoice_number || ''}`}>
          <ModalBody>
            {loadingDetail ? (
              <div className="text-center py-8 text-gray-500">Chargement des details...</div>
            ) : (
              <div className="space-y-4 text-sm">
                {/* Choix du format d'export */}
                <div className="flex justify-end">
                  <DropdownMenu>
                    {/* `asChild` : le trigger fusionne son onClick sur le Button.
                        Sans lui, DropdownMenuTrigger enveloppe les enfants dans un
                        <button>, ce qui imbriquerait deux <button> (HTML invalide)
                        et ferait perdre le style du Button. */}
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" />
                        Exporter la facture
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuItem onClick={() => handleExportInvoice('word')}>
                        <span className="flex items-center gap-2">
                          <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                          Document Word (.doc)
                        </span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExportInvoice('pdf')}>
                        <span className="flex items-center gap-2">
                          <FileType className="h-4 w-4 text-red-600" />
                          Document PDF (.pdf)
                        </span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-lg">
                  <div><span className="text-gray-500">Patient :</span> <strong className="text-gray-900">{selectedInvoice.patient?.nom_complet || selectedInvoice.patient_nom || 'N/A'}</strong></div>
                  <div><span className="text-gray-500">Date :</span> <strong>{selectedInvoice.invoice_date || selectedInvoice.date}</strong></div>
                  <div><span className="text-gray-500">Montant total :</span> <strong className="text-gray-900">{Number(selectedInvoice.total_amount || selectedInvoice.montant || 0).toLocaleString('fr-FR')} {devise}</strong></div>
                  <div><span className="text-gray-500">Paye :</span> <strong className="text-green-700">{Number(selectedInvoice.paid_amount || selectedInvoice.montant_paye || 0).toLocaleString('fr-FR')} {devise}</strong></div>
                  <div><span className="text-gray-500">Statut :</span> <Badge variant={STATUS_VARIANTS[selectedInvoice.status]}>{STATUS_LABELS[selectedInvoice.status] || selectedInvoice.status}</Badge></div>
                  <div><span className="text-gray-500">Reste a payer :</span> <strong className="text-red-600">{Number((selectedInvoice.total_amount || selectedInvoice.montant || 0) - (selectedInvoice.paid_amount || selectedInvoice.montant_paye || 0)).toLocaleString('fr-FR')} {devise}</strong></div>
                </div>

                {/* Items */}
                {detailInvoiceItems.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Elements factures</h4>
                    <table className="w-full text-xs border border-gray-200 rounded">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="text-left p-2">Description</th>
                          <th className="text-right p-2">Qte</th>
                          <th className="text-right p-2">Prix unit.</th>
                          <th className="text-right p-2">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailInvoiceItems.map((it, i) => (
                          <tr key={i} className="border-t border-gray-100">
                            <td className="p-2">{it.label || it.description || it.name || '-'}</td>
                            <td className="p-2 text-right">{it.quantity ?? it.qte ?? 1}</td>
                            <td className="p-2 text-right">{Number(it.unit_price ?? it.price ?? 0).toLocaleString('fr-FR')} {devise}</td>
                            <td className="p-2 text-right font-medium">{Number(it.total_amount ?? it.total ?? 0).toLocaleString('fr-FR')} {devise}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Paiements associes */}
                {Array.isArray(selectedInvoice.payments) && selectedInvoice.payments.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Paiements enregistres ({selectedInvoice.payments.length})</h4>
                    <div className="space-y-1.5">
                      {selectedInvoice.payments.map((p, i) => (
                        <div key={i} className="flex justify-between items-center bg-green-50 px-3 py-2 rounded text-xs">
                          <span className="font-medium text-green-900">{p.transaction_reference || `Paiement #${p.id}`} &mdash; {METHOD_LABELS[p.payment_method] || p.payment_method || 'Especes'}</span>
                          <span className="text-gray-500">{p.payment_date || p.created_at}</span>
                          <strong className="text-green-700">{Number(p.amount).toLocaleString('fr-FR')} {devise}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </ModalBody>
        </Modal>
      )}

      {/* Modale detail Transaction generique */}
      {selectedTx && (
        <Modal isOpen={Boolean(selectedTx)} onClose={() => setSelectedTx(null)} title={`Detail du mouvement : ${selectedTx.reference}`}>
          <ModalBody>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div><span className="text-xs text-gray-500">Type de mouvement :</span> <p className="font-bold text-gray-900">{TYPE_CONFIG[selectedTx.type]?.label || selectedTx.type}</p></div>
                <div><span className="text-xs text-gray-500">Reference :</span> <p className="font-bold text-gray-900">{selectedTx.reference}</p></div>
                <div><span className="text-xs text-gray-500">Patient :</span> <p className="font-bold text-gray-900">{selectedTx.patient_nom}</p></div>
                <div><span className="text-xs text-gray-500">Date :</span> <p className="font-bold text-gray-900">{selectedTx.date}</p></div>
                <div><span className="text-xs text-gray-500">Montant total :</span> <p className="font-bold text-gray-900">{Number(selectedTx.montant).toLocaleString('fr-FR')} {devise}</p></div>
                <div><span className="text-xs text-gray-500">Montant regle :</span> <p className="font-bold text-green-700">{selectedTx.montant_paye !== null ? `${Number(selectedTx.montant_paye).toLocaleString('fr-FR')} ${devise}` : '-'}</p></div>
                <div><span className="text-xs text-gray-500">Statut :</span> <div><Badge variant={STATUS_VARIANTS[selectedTx.status]}>{STATUS_LABELS[selectedTx.status] || selectedTx.status}</Badge></div></div>
                <div><span className="text-xs text-gray-500">Mode de reglement :</span> <p className="font-bold text-gray-900">{selectedTx.methode ? (METHOD_LABELS[selectedTx.methode] || selectedTx.methode) : 'Non specifie'}</p></div>
              </div>

              {selectedTx.notes && (
                <div className="bg-teal-50/50 p-3 rounded-lg border border-teal-100">
                  <span className="text-xs font-semibold text-teal-800">Details / Actes :</span>
                  <p className="text-xs text-gray-700 mt-1">{selectedTx.notes}</p>
                </div>
              )}
            </div>
          </ModalBody>
        </Modal>
      )}

    </div>
  );
}