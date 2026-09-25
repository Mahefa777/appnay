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
  CheckCircle2,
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
import ResultatAnalyseModal from '../components/ResultatAnalyseModal.jsx';
import ResultatAnalyseDetailModal from '../components/ResultatAnalyseDetailModal.jsx';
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
  const [isResultatModalOpen, setIsResultatModalOpen] = useState(false);
  const [resultatAnalyse, setResultatAnalyse] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailAnalyse, setDetailAnalyse] = useState(null);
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
        patient_id:  p.id              || transferData.patient_id || '',
        patient:     p,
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

  // Ouvrir le modal de résultat d'analyse
  const handleResultatAnalyse = (analyse) => {
    setResultatAnalyse(analyse);
    setIsResultatModalOpen(true);
  };

  // Ouvrir le modal de détail des résultats
  const handleViewDetail = (analyse) => {
    setDetailAnalyse(analyse);
    setIsDetailModalOpen(true);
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

  // Gérer le succès de la modal de résultat
  const handleResultatModalSuccess = () => {
    setIsResultatModalOpen(false);
    setResultatAnalyse(null);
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

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Total analyses</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-teal-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Payées</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.paye}</p>
              </div>
              <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Reçues</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.recu}</p>
              </div>
              <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Non payées</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.non_paye}</p>
              </div>
              <XCircle className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div>
              <Input
                placeholder="Rechercher par nom/prénom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="text-sm"
              />
            </div>
            <div>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-sm"
              />
            </div>
            <div>
              <Select value={statutPaiement} onValueChange={setStatutPaiement}>
                <SelectTrigger className="text-sm">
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
            <div className="flex items-end">
              <Button variant="outline" onClick={resetFilters} size="sm" className="w-full sm:w-auto">
                Réinitialiser
              </Button>
            </div>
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
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead>Nom Prénom</TableHead>
                    <TableHead className="hidden md:table-cell">Âge</TableHead>
                    <TableHead className="hidden lg:table-cell">Adresse</TableHead>
                    <TableHead className="hidden md:table-cell">Téléphone</TableHead>
                    <TableHead className="hidden xl:table-cell">Examens</TableHead>
                    <TableHead className="hidden sm:table-cell">Prix ({devise})</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50/80 transition-colors">
                      <TableCell className="hidden sm:table-cell text-xs text-gray-700 whitespace-nowrap">{formatDate(item.date_analyse)}</TableCell>
                      <TableCell className="font-semibold text-gray-900">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                          <span>{item.nom} {item.prenom}</span>
                          {item.sexe && <span className="text-xs text-gray-500 font-normal">({item.sexe})</span>}
                        </div>
                        <div className="sm:hidden text-xs text-teal-600 mt-1">{formatDate(item.date_analyse)}</div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{item.age ? `${item.age} ans` : '-'}</TableCell>
                      <TableCell className="hidden lg:table-cell text-gray-500 text-sm">
                        {item.adresse || '-'}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-gray-500 text-sm">
                        {item.telephone || '-'}
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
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
                      <TableCell className="hidden sm:table-cell text-sm font-semibold text-gray-900 whitespace-nowrap">
                        {item.montant != null && Number(item.montant) > 0 ? (
                          `${Number(item.montant).toLocaleString('fr-FR')} ${devise}`
                        ) : (
                          <span className="text-xs text-gray-400 font-normal">0 {devise}</span>
                        )}
                      </TableCell>
                      <TableCell>{getStatutBadge(item.statut_paiement)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1 flex-wrap">
                          {/* Bouton Resultat analyse */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleResultatAnalyse(item)}
                            className="flex items-center gap-1 text-teal-700 hover:text-teal-900 bg-teal-50/50 hover:bg-teal-100/70 border-teal-300 shadow-sm text-xs px-2 py-1"
                            title="Saisir les résultats d'analyse"
                          >
                            <CheckCircle2 className="h-3 w-3 text-teal-600" />
                            <span className="hidden sm:inline font-medium">Résultat</span>
                          </Button>

                          {/* Bouton Voir résultat */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetail(item)}
                            className="flex items-center gap-1 text-blue-700 hover:text-blue-900 bg-blue-50/50 hover:bg-blue-100/70 border-blue-300 shadow-sm text-xs px-2 py-1"
                            title="Voir le détail des résultats d'analyse"
                          >
                            <FileText className="h-3 w-3 text-blue-600" />
                            <span className="hidden sm:inline font-medium">Voir</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditAnalyse(item)}
                            className="flex items-center gap-1 text-gray-700 hover:text-teal-700 text-xs px-2 py-1"
                            title="Modifier l'analyse et ses résultats"
                          >
                            <Edit className="h-3 w-3" />
                            <span className="hidden sm:inline">Modifier</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(item)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 text-xs px-2 py-1"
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

      {/* Modal de résultat d'analyse */}
      <ResultatAnalyseModal
        isOpen={isResultatModalOpen}
        onClose={() => { setIsResultatModalOpen(false); setResultatAnalyse(null); }}
        onSuccess={handleResultatModalSuccess}
        analyse={resultatAnalyse}
      />

      {/* Modal de détail des résultats */}
      <ResultatAnalyseDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => { setIsDetailModalOpen(false); setDetailAnalyse(null); }}
        analyse={detailAnalyse}
        onEdit={handleResultatAnalyse}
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