import { useState, useEffect, useCallback, useRef } from 'react';
import { ConfirmModal, AlertModal } from '../components/ui/Modal.jsx';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  FileText,
  Download
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import AnalyseRegistreModal from '../components/AnalyseRegistreModal.jsx';
import apiService from '../services/apiService.js';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { exportAnalyseToWord } from '../lib/exportAnalyseWord.js';
import { toast } from 'sonner';

export default function AnalysesRegistrePage() {
  const { transferData, clearTransfer } = usePatientTransfer();
  const { settings, devise } = useSettings();
  const transferHandled = useRef(false);

  // États
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [statutPaiement, setStatutPaiement] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnalyse, setEditingAnalyse] = useState(null);
  const [defaultValues, setDefaultValues] = useState(null);
  const [stats, setStats] = useState({ total: 0, paye: 0, recu: 0, non_paye: 0 });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, analyse: null });
  const [alert, setAlert] = useState({ isOpen: false, message: '', variant: 'info' });

  // Debounce pour la recherche
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Charger les données
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: page,
        per_page: 15,
        search: debouncedSearch,
        date: date,
        statut_paiement: statutPaiement,
      };
      
      const response = await apiService.getAnalysesRegistre(params);
      
      if (response.success) {
        const d = response.data;
        setData(d.data || []);
        setTotalPages(d.last_page || 1);
        setTotalItems(d.total || 0);
      } else {
        setError(`Erreur: ${response.message || 'chargement échoué'}`);
      }
    } catch (err) {
      console.error('Fetch data error:', err);
      setError(`Erreur de connexion: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, date, statutPaiement]);

  // Charger les statistiques
  const loadStats = useCallback(async () => {
    try {
      const response = await apiService.getAnalysesRegistreStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  }, []);

  // Charger les données au montage
  useEffect(() => {
    loadData();
    loadStats();
  }, [loadData, loadStats]);

  // Recharger les données au changement de filtres
  useEffect(() => {
    setPage(1);
  }, [date, statutPaiement]);

  useEffect(() => {
    if (
      !transferHandled.current &&
      transferData?.statut === 'analyses'
    ) {
      transferHandled.current = true;
      const p = transferData.patient || {};
      setDefaultValues({
        nom:         p.nom         || '',
        prenom:      p.prenom      || '',
        age:         p.age         || '',
        adresse:     p.adresse     || p.address || '',
        telephone:   p.telephone   || p.phone   || '',
      });
      setEditingAnalyse(null);
      setIsModalOpen(true);
      clearTransfer();
    }
  }, [transferData]);

  // Ajouter une nouvelle analyse
  const handleAddAnalyse = () => {
    setEditingAnalyse(null);
    setIsModalOpen(true);
  };

  // Modifier une analyse
  const handleEditAnalyse = (analyse) => {
    setEditingAnalyse(analyse);
    setIsModalOpen(true);
  };

  // Exporter une analyse en document Word
  const handleExportWord = (analyse) => {
    try {
      exportAnalyseToWord(analyse, settings);
      toast.success(`Résultats d'analyse de ${analyse.nom} ${analyse.prenom} exportés en Word`);
    } catch (err) {
      console.error('Erreur export Word:', err);
      toast.error("Erreur lors de l'exportation du document Word");
    }
  };

  // Supprimer une analyse
  const handleDeleteClick = (analyse) => {
    setDeleteConfirm({ isOpen: true, analyse });
  };

  const handleDeleteConfirm = async () => {
    const analyse = deleteConfirm.analyse;
    if (!analyse) return;

    try {
      const response = await apiService.deleteAnalyseRegistre(analyse.id);

      if (response.success) {
        loadData();
        loadStats();
        setDeleteConfirm({ isOpen: false, analyse: null });
        toast.success('Analyse supprimée avec succès');
      } else {
        setDeleteConfirm({ isOpen: false, analyse: null });
        setAlert({ isOpen: true, message: 'Erreur lors de la suppression', variant: 'error' });
      }
    } catch (err) {
      console.error('Delete error:', err);
      setDeleteConfirm({ isOpen: false, analyse: null });
      setAlert({ isOpen: true, message: 'Erreur de connexion au serveur', variant: 'error' });
    }
  };

  // Gérer le succès de la modal
  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingAnalyse(null);
    loadData();
    loadStats();
  };

  // Obtenir la couleur du badge de statut
  const getStatutBadge = (statut) => {
    switch (statut) {
      case 'paye':
        return <Badge className="bg-green-100 text-green-800">Payé</Badge>;
      case 'recu':
        return <Badge className="bg-orange-100 text-orange-800">Reçu</Badge>;
      case 'non_paye':
      default:
        return <Badge className="bg-red-100 text-red-800">Non payé</Badge>;
    }
  };

  // Formater la date
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR');
  };

  const resetFilters = () => {
    setSearch('');
    setDate('');
    setStatutPaiement('');
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registre des Analyses</h1>
          <p className="text-gray-600 mt-1">
            Gestion du registre des analyses médicales et prescription des résultats
          </p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={data.map(a => ({ 
              Date: a.date_analyse || '', 
              Nom: a.nom, 
              Prénom: a.prenom, 
              Âge: a.age || '', 
              Adresse: a.adresse || '', 
              Téléphone: a.telephone || '', 
              'Montant': `${a.montant || 0} ${devise}`,
              Statut: a.statut_paiement || '' 
            }))} 
            fileName="registre-analyses-global" 
            title="Registre Global des Analyses" 
            variant="outline" 
            size="sm" 
          />
          <Button variant="outline" onClick={loadData} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button onClick={handleAddAnalyse} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white">
            <Plus className="h-4 w-4" />
            Nouvelle analyse
          </Button>
        </div>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total entrées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-xs text-gray-500 mt-1">Total: {Number(stats.montant_total || 0).toLocaleString('fr-FR')} {devise}</p>
              </div>
              <User className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Payé</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.paye}</p>
                <p className="text-xs text-green-600 font-medium mt-1">+{Number(stats.montant_paye || 0).toLocaleString('fr-FR')} {devise}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Reçu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.recu}</p>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Non payé</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.non_paye}</p>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Input
                placeholder="Rechercher par nom/prénom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <Select value={statutPaiement} onValueChange={setStatutPaiement}>
                <SelectTrigger>
                  <SelectValue placeholder="Statut paiement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les statuts</SelectItem>
                  <SelectItem value="non_paye">Non payé</SelectItem>
                  <SelectItem value="recu">Reçu</SelectItem>
                  <SelectItem value="paye">Payé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={resetFilters} size="sm">
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600">{error}</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-8">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Aucune analyse trouvée</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Nom Prénom</TableHead>
                    <TableHead>Âge</TableHead>
                    <TableHead>Adresse</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Examens Prescrits</TableHead>
                    <TableHead>Prix ({devise})</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50/80 transition-colors">
                      <TableCell className="text-xs text-gray-700 whitespace-nowrap">{formatDate(item.date_analyse)}</TableCell>
                      <TableCell className="font-semibold text-gray-900">
                        {item.nom} {item.prenom}
                        {item.sexe && <span className="ml-1.5 text-xs text-gray-500 font-normal">({item.sexe})</span>}
                      </TableCell>
                      <TableCell className="text-sm">{item.age ? `${item.age} ans` : '-'}</TableCell>
                      <TableCell className="text-gray-500 text-sm">
                        {item.adresse || '-'}
                      </TableCell>
                      <TableCell className="text-gray-500 text-sm">
                        {item.telephone || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {item.examens && item.examens.length > 0 ? (
                            item.examens.map((e, idx) => (
                              <span 
                                key={idx} 
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200"
                                title={e.resultat ? "Résultat prescrit enregistré" : "Sans résultat"}
                              >
                                {e.nom_examen}
                                {e.resultat && <span className="ml-1 text-[10px] text-teal-600">✓</span>}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                        {item.montant != null && Number(item.montant) > 0 ? (
                          `${Number(item.montant).toLocaleString('fr-FR')} ${devise}`
                        ) : (
                          <span className="text-xs text-gray-400 font-normal">0 {devise}</span>
                        )}
                      </TableCell>
                      <TableCell>{getStatutBadge(item.statut_paiement)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Bouton Exporter Word */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleExportWord(item)}
                            className="flex items-center gap-1.5 text-blue-700 hover:text-blue-900 bg-blue-50/50 hover:bg-blue-100/70 border-blue-300 shadow-sm"
                            title="Exporter le résultat en document Word (.doc)"
                          >
                            <FileText className="h-3.5 w-3.5 text-blue-600" />
                            <span className="font-medium text-xs">Exporter Word</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditAnalyse(item)}
                            className="flex items-center gap-1 text-gray-700 hover:text-teal-700"
                            title="Modifier l'analyse et ses résultats"
                          >
                            <Edit className="h-3 w-3" />
                            <span className="text-xs">Modifier</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(item)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="Supprimer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Affichage de {((page - 1) * 15) + 1} à {Math.min(page * 15, totalItems)} sur {totalItems} entrées
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm text-gray-600">
              Page {page} sur {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal */}
      <AnalyseRegistreModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingAnalyse(null); setDefaultValues(null); }}
        onSuccess={handleModalSuccess}
        editingAnalyse={editingAnalyse}
        defaultValues={defaultValues}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, analyse: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'analyse"
        message="Êtes-vous sûr de vouloir supprimer cette analyse ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* Modal d'alerte */}
      <AlertModal
        isOpen={alert.isOpen}
        onClose={() => setAlert({ isOpen: false, message: '', variant: 'info' })}
        message={alert.message}
        variant={alert.variant}
      />
    </div>
  );
}