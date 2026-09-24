import { useState, useEffect, useCallback } from 'react';
import { 
  ShieldAlert, 
  Search, 
  RefreshCw, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Activity 
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

export default function FinancialAuditPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getFinancialAuditLogs({
        action: actionFilter || undefined,
        page,
        per_page: 25,
      });

      if (res.success && res.data) {
        setLogs(res.data.data || res.data);
        setTotalPages(res.data.last_page || 1);
      }
    } catch (err) {
      toast.error('Erreur lors du chargement des logs d\'audit');
    } finally {
      setLoading(false);
    }
  }, [actionFilter, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const getActionBadge = (action) => {
    if (action.includes('created')) {
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{action}</Badge>;
    }
    if (action.includes('issued') || action.includes('recorded')) {
      return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">{action}</Badge>;
    }
    if (action.includes('voided') || action.includes('cancelled')) {
      return <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">{action}</Badge>;
    }
    return <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">{action}</Badge>;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-emerald-600" />
            Journal d'Audit Financier
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Traçabilité intégrale et immuable de toutes les opérations financières, émissions et annulations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
        </div>
      </div>

      {/* Tableau d'audit */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date & Heure</TableHead>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entité cible</TableHead>
                <TableHead>Motif / Détails</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                    Chargement des journaux d'audit...
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                    Aucun événement d'audit enregistré.
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50/80 font-mono text-xs">
                    <TableCell className="text-slate-600">
                      {new Date(log.created_at).toLocaleString('fr-FR')}
                    </TableCell>
                    <TableCell className="font-sans font-medium text-slate-900">
                      {log.user ? `${log.user.nom} ${log.user.prenom}` : 'Système'}
                    </TableCell>
                    <TableCell>{getActionBadge(log.action)}</TableCell>
                    <TableCell className="text-slate-700">
                      {log.auditable_type.split('\\').pop()} #{log.auditable_id}
                    </TableCell>
                    <TableCell className="font-sans text-slate-600 max-w-xs truncate">
                      {log.reason || (log.new_values ? JSON.stringify(log.new_values) : '-')}
                    </TableCell>
                    <TableCell className="text-slate-400">{log.ip_address || '-'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center text-sm text-slate-500">
          <span>Page {page} sur {totalPages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Précédent
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Suivant <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
