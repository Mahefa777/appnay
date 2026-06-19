import { useState, useEffect, useCallback } from 'react';
import { ConfirmModal, AlertModal } from '../components/ui/Modal.jsx';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Package,
  Box,
  ChevronLeft,
  ChevronRight,
  Layers,
  Eye,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/Dialog.jsx';
import MaterielModal from '../components/MaterielModal.jsx';
import apiService from '../services/apiService.js';

// ─── Modal Détails Ensemble ───────────────────────────────────────────────────
function EnsembleDetailsModal({ isOpen, onClose, materiel }) {
  if (!isOpen || !materiel) return null;

  const composants = materiel.composants || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="min-w-5xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <Box className="h-5 w-5 text-purple-600" />
            Détails de l'ensemble
          </DialogTitle>
        </DialogHeader>

        {/* Infos principales */}
        <div className="bg-purple-50 border border-purple-100 rounded-lg p-4 space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{materiel.nom}</h2>
              {materiel.categorie && (
                <span className="text-sm text-gray-500">{materiel.categorie}</span>
              )}
            </div>
            <Badge className="bg-purple-100 text-purple-800">Ensemble</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
            <div>
              <span className="text-gray-500">Quantité :</span>
              <span className="ml-2 font-semibold text-gray-900">{materiel.quantite}</span>
            </div>
            <div>
              <span className="text-gray-500">Composants :</span>
              <span className="ml-2 font-semibold text-purple-700">{composants.length}</span>
            </div>
            {materiel.observation && (
              <div className="col-span-2">
                <span className="text-gray-500">Observation :</span>
                <span className="ml-2 text-gray-700">{materiel.observation}</span>
              </div>
            )}
          </div>
        </div>

        {/* Liste des composants */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <Layers className="h-4 w-4 text-gray-500" />
            Composants ({composants.length})
          </h3>

          {composants.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <Package className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Aucun composant enregistré</p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-8">#</TableHead>
                    <TableHead>Nom du composant</TableHead>
                    <TableHead className="text-center w-24">Quantité</TableHead>
                    <TableHead>Observation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {composants.map((composant, index) => (
                    <TableRow key={composant.id ?? index}>
                      <TableCell className="text-gray-400 text-sm">{index + 1}</TableCell>
                      <TableCell className="font-medium text-gray-900">
                        {composant.nom_composant}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-gray-100 text-gray-700">{composant.quantite}</Badge>
                      </TableCell>
                      <TableCell className="text-gray-500 text-sm">
                        {composant.observation || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Pied */}
        <div className="flex justify-end pt-2 border-t">
          <Button variant="outline" onClick={onClose}>Fermer</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function MaterielPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categorie, setCategorie] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMateriel, setEditingMateriel] = useState(null);
  const [stats, setStats] = useState({ total: 0, ensembles: 0, simples: 0, total_quantite: 0 });
  const [categories, setCategories] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [detailsMateriel, setDetailsMateriel] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, materiel: null });
  const [alert, setAlert] = useState({ isOpen: false, message: '', variant: 'info' });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, per_page: 15, search: debouncedSearch, categorie, type };
      const response = await apiService.getMateriel(params);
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
  }, [page, debouncedSearch, categorie, type]);

  const loadStats = useCallback(async () => {
    try {
      const response = await apiService.getMaterielStatistiques();
      if (response.success) setStats(response.data);
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const response = await apiService.getMaterielCategories();
      if (response.success) setCategories(response.data);
    } catch (err) {
      console.error('Fetch categories error:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
    loadStats();
    loadCategories();
  }, [loadData, loadStats, loadCategories]);

  useEffect(() => { setPage(1); }, [categorie, type]);

  const handleAddMateriel = () => { setEditingMateriel(null); setIsModalOpen(true); };
  const handleEditMateriel = (m) => { setEditingMateriel(m); setIsModalOpen(true); };
  const handleShowDetails = (m) => { setDetailsMateriel(m); setIsDetailsOpen(true); };

  const handleDeleteClick = (materiel) => {
    setDeleteConfirm({ isOpen: true, materiel });
  };

  const handleDeleteConfirm = async () => {
    const materiel = deleteConfirm.materiel;
    if (!materiel) return;
    try {
      const response = await apiService.deleteMateriel(materiel.id);
      if (response.success) { loadData(); loadStats(); setDeleteConfirm({ isOpen: false, materiel: null }); }
      else { setDeleteConfirm({ isOpen: false, materiel: null }); setAlert({ isOpen: true, message: 'Erreur lors de la suppression', variant: 'error' }); }
    } catch (err) {
      console.error('Delete error:', err);
      setDeleteConfirm({ isOpen: false, materiel: null });
      setAlert({ isOpen: true, message: 'Erreur de connexion au serveur', variant: 'error' });
    }
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingMateriel(null);
    loadData();
    loadStats();
  };

  const getTypeBadge = (estEnsemble) => estEnsemble
    ? <Badge className="bg-purple-100 text-purple-800">Ensemble</Badge>
    : <Badge className="bg-blue-100 text-blue-800">Simple</Badge>;

  const resetFilters = () => {
    setSearch('');
    setCategorie('');
    setType('');
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Matériel Médical</h1>
          <p className="text-gray-600 mt-1">Gestion de l'inventaire des équipements et matériels médicaux</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadData} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button onClick={handleAddMateriel} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau matériel
          </Button>
        </div>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total équipements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Ensembles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.ensembles}</p>
              <Box className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Équipements simples</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.simples}</p>
              <Layers className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Quantité totale</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.total_quantite}</p>
              <Package className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={categorie} onValueChange={setCategorie}>
              <SelectTrigger><SelectValue placeholder="Catégorie" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes les catégories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les types</SelectItem>
                <SelectItem value="ensemble">Ensembles</SelectItem>
                <SelectItem value="simple">Équipements simples</SelectItem>
              </SelectContent>
            </Select>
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
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600">{error}</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Aucun matériel trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Quantité</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Observation</TableHead>
                    <TableHead>Composants</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.nom}</TableCell>
                      <TableCell>{item.quantite}</TableCell>
                      <TableCell>{item.categorie || '-'}</TableCell>
                      <TableCell>{getTypeBadge(item.est_ensemble)}</TableCell>
                      <TableCell className="text-gray-500 text-sm">{item.observation || '-'}</TableCell>
                      <TableCell>
                        {item.est_ensemble ? (
                          <span className="text-sm text-purple-600">
                            {item.composants?.length || 0} composant(s)
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {item.est_ensemble && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleShowDetails(item)}
                              className="flex items-center gap-1 text-purple-600 hover:text-purple-700 hover:border-purple-300"
                            >
                              <Eye className="h-3 w-3" />
                              Détails
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditMateriel(item)}
                            className="flex items-center gap-1"
                          >
                            <Edit className="h-3 w-3" />
                            Modifier
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(item)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            Supprimer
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
            <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm text-gray-600">Page {page} sur {totalPages}</span>
            <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal édition/création */}
      <MaterielModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingMateriel(null); }}
        onSuccess={handleModalSuccess}
        editingMateriel={editingMateriel}
      />

      {/* Modal détails ensemble */}
      <EnsembleDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => { setIsDetailsOpen(false); setDetailsMateriel(null); }}
        materiel={detailsMateriel}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, materiel: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le matériel"
        message={`Êtes-vous sûr de vouloir supprimer ce matériel ?${deleteConfirm.materiel?.est_ensemble ? ' Cela supprimera également tous ses composants.' : ''} Cette action est irréversible.`}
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