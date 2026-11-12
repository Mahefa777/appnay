import Pagination from './ui/Pagination.jsx';
import { useState, useEffect, useCallback } from 'react';
import {
  History, Search, ChevronLeft, ChevronRight, X,
  Package, User, ArrowDownCircle, ArrowUpCircle, ArrowLeftRight
} from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Badge } from './ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Spinner } from './ui/Spinner.jsx';
import { ExportButton } from './ExportButton.jsx';
import apiService from '../services/apiService.js';
import { capitalizeWords } from '../lib/utils.js';
import { toast } from 'sonner';

// Libellés + couleurs par acte (miroir de StockMovement::TYPES côté Laravel)
const TYPE_META = {
  entree:       { label: 'Entrée',                cls: 'bg-green-50 text-green-700 border-green-200', icon: ArrowDownCircle },
  sortie:       { label: 'Sortie',                cls: 'bg-red-50 text-red-700 border-red-200',       icon: ArrowUpCircle },
  ajustement:   { label: 'Ajustement',            cls: 'bg-gray-50 text-gray-700 border-gray-200',    icon: ArrowLeftRight },
  commande:     { label: 'Commande fournisseur',  cls: 'bg-blue-50 text-blue-700 border-blue-200',    icon: ArrowDownCircle },
  transfert:    { label: 'Transfert',             cls: 'bg-cyan-50 text-cyan-700 border-cyan-200',    icon: ArrowLeftRight },
  inventaire:   { label: 'Inventaire',            cls: 'bg-purple-50 text-purple-700 border-purple-200', icon: ArrowLeftRight },
  dispensation: { label: 'Dispensation',          cls: 'bg-orange-50 text-orange-700 border-orange-200', icon: ArrowUpCircle },
};

const PER_PAGE = 15;

export default function HistoriqueMouvementsModal({ open, onOpenChange }) {
  const [movements, setMovements] = useState([]);
  const [stats, setStats] = useState(null);
  const [types, setTypes] = useState({});
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: PER_PAGE };
      if (search.trim()) params.search = search.trim();
      if (type) params.type = type;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;

      const res = await apiService.getAllMedicineStockMovements(params);
      if (res.success) {
        setMovements(res.data?.data || []);
        setTotalPages(res.data?.last_page || 1);
        setTotal(res.data?.total || 0);
        setStats(res.stats || null);
        if (res.types) setTypes(res.types);
      } else {
        toast.error(res.message || "Impossible de charger l'historique");
      }
    } catch (err) {
      console.error('Historique mouvements error:', err);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [page, search, type, dateFrom, dateTo]);

  // Rechargement à l'ouverture et à chaque changement de filtre
  useEffect(() => {
    if (open) fetchAll();
  }, [open, fetchAll]);

  // Retour à la page 1 quand un filtre change
  useEffect(() => {
    setPage(1);
  }, [search, type, dateFrom, dateTo]);

  const resetFilters = () => {
    setSearch('');
    setType('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR') : '-');
  const fmtNombre = (v) => Number(v || 0).toLocaleString('fr-FR');

  const typeMeta = (t) =>
    TYPE_META[t] || { label: types[t] || t || '—', cls: 'bg-gray-50 text-gray-700 border-gray-200' };

  const exportRows = movements.map((m) => ({
    'Date': fmtDate(m.date),
    'Heure': m.heure || '',
    'Médicament': m.medicine,
    'Acte': m.type_libelle || m.type,
    'Quantité': m.quantite,
    'Stock avant': m.stock_avant,
    'Stock après': m.stock_apres,
    'Motif': m.motif || '',
    'Effectué par': capitalizeWords(m.personnel_libelle),
    'Poste': capitalizeWords(m.personnel?.poste_libelle || ''),
  }));

  const fetchAllExportRows = async () => {
    try {
      const params = { all: 1, per_page: 5000 };
      if (search.trim()) params.search = search.trim();
      if (type) params.type = type;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;

      const res = await apiService.getAllMedicineStockMovements(params);
      const list = (res?.success && res.data?.data) ? res.data.data : movements;
      return list.map((m) => ({
        'Date': fmtDate(m.date),
        'Heure': m.heure || '',
        'Médicament': m.medicine,
        'Acte': m.type_libelle || m.type,
        'Quantité': m.quantite,
        'Stock avant': m.stock_avant,
        'Stock après': m.stock_apres,
        'Motif': m.motif || '',
        'Effectué par': capitalizeWords(m.personnel_libelle),
        'Poste': capitalizeWords(m.personnel?.poste_libelle || ''),
      }));
    } catch (err) {
      console.error('Error fetching full movements for export:', err);
      return exportRows;
    }
  };

  const statsCards = stats
    ? [
        { label: 'Mouvements', value: fmtNombre(stats.total), sub: 'Total', icon: History, color: 'text-gray-900', bg: 'bg-gray-100' },
        { label: 'Entrées', value: `${fmtNombre(stats.qte_entree)} u.`, sub: `${stats.entrees} mouvement(s)`, icon: ArrowDownCircle, color: 'text-green-700', bg: 'bg-green-50' },
        { label: 'Sorties', value: `${fmtNombre(stats.qte_sortie)} u.`, sub: `${stats.sorties} mouvement(s)`, icon: ArrowUpCircle, color: 'text-red-700', bg: 'bg-red-50' },
        { label: 'Autres actes', value: fmtNombre(stats.autres), sub: 'Ajust./transf.', icon: ArrowLeftRight, color: 'text-gray-700', bg: 'bg-gray-50' },
        { label: 'Médicaments', value: fmtNombre(stats.medicines), sub: 'Concernés', icon: Package, color: 'text-blue-700', bg: 'bg-blue-50' },
        { label: 'Personnels', value: fmtNombre(stats.personnes), sub: 'Auteurs', icon: User, color: 'text-purple-700', bg: 'bg-purple-50' },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pr-8">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-blue-600" />
                Historique complet des mouvements de médicaments
              </DialogTitle>
              <p className="text-sm text-gray-500 mt-1">
                Tous les actes d'entrée, de sortie et d'ajustement du stock, avec le personnel
                responsable, la date et l'heure.
              </p>
            </div>
            {total > 0 && (
              <ExportButton
                getData={fetchAllExportRows}
                data={exportRows}
                fileName="historique-mouvements-medicaments"
                title="Historique des mouvements de médicaments"
                variant="outline"
                size="sm"
                label="Exporter"
                direction="down"
              />
            )}
          </div>
        </DialogHeader>

        {/* Filtres */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pb-3 border-b">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher : médicament, motif, personnel..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">Tous les actes</option>
            {Object.entries(TYPE_META).map(([key, meta]) => (
              <option key={key} value={key}>{meta.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="Date de début" />
            <span className="text-gray-400 text-xs">→</span>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="Date de fin" />
          </div>
        </div>

        {/* Totaux */}
        {statsCards.length > 0 && (
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 py-3">
            {statsCards.map((s) => (
              <div key={s.label} className="flex items-center gap-2 p-2 rounded-lg border bg-white">
                <div className={`p-1.5 rounded-lg ${s.bg}`}>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div className="min-w-0">
                  <p className={`text-base font-bold leading-tight ${s.color}`}>{s.value}</p>
                  <p className="text-[11px] text-gray-500 truncate" title={s.sub}>{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tableau */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="text-center py-10">
              <Spinner size={28} className="mx-auto" />
              <p className="text-gray-500 text-sm mt-2">Chargement de l'historique...</p>
            </div>
          ) : movements.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <History className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>Aucun mouvement enregistré pour ces critères</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50 z-10">
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 font-medium text-gray-600 whitespace-nowrap">Date</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600 whitespace-nowrap">Heure</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Médicament</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Acte</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-600 whitespace-nowrap">Quantité</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-600 whitespace-nowrap">Avant</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-600 whitespace-nowrap">Après</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Motif</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Effectué par</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((m) => {
                    const meta = typeMeta(m.type);
                    return (
                      <tr key={m.id} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-600 whitespace-nowrap">{fmtDate(m.date)}</td>
                        <td className="py-2 px-3 text-gray-500 whitespace-nowrap font-mono text-xs">{m.heure || '-'}</td>
                        <td className="py-2 px-3 font-medium">{m.medicine}</td>
                        <td className="py-2 px-3">
                          <Badge variant="outline" className={meta.cls}>{m.type_libelle || meta.label}</Badge>
                        </td>
                        <td className={`py-2 px-3 text-right font-semibold whitespace-nowrap ${
                          m.variation > 0 ? 'text-green-700' : m.variation < 0 ? 'text-red-700' : 'text-gray-600'
                        }`}>
                          {m.variation > 0 ? '+' : m.variation < 0 ? '-' : ''}{fmtNombre(m.quantite)}
                        </td>
                        <td className="py-2 px-3 text-right text-gray-500">{fmtNombre(m.stock_avant)}</td>
                        <td className="py-2 px-3 text-right font-medium">{fmtNombre(m.stock_apres)}</td>
                        <td className="py-2 px-3 text-gray-600">{m.motif || '-'}</td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                              {(m.personnel?.prenom?.[0] || m.personnel?.nom?.[0] || '?').toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate">{capitalizeWords(m.personnel_libelle)}</p>
                              {m.personnel?.poste_libelle && (
                                <p className="text-[11px] text-gray-500 truncate">{capitalizeWords(m.personnel.poste_libelle)}</p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pied : pagination + export */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t">
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-sm text-gray-600">
              {fmtNombre(total)} mouvement(s) au total
              {totalPages > 1 && ` — page ${page} sur ${totalPages}`}
            </p>
            {movements.length > 0 && (
              <ExportButton
                getData={fetchAllExportRows}
                data={exportRows}
                fileName="historique-mouvements-medicaments"
                title="Historique des mouvements de médicaments"
                variant="outline"
                size="sm"
                label="Exporter"
                direction="up"
                align="left"
              />
            )}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={loading}
            className="py-1"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

