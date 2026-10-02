import { useState, useEffect } from 'react';
import { ConfirmModal } from '../components/ui/Modal.jsx';
import { Package, AlertTriangle, Plus, Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, XCircle, Clock, X, RefreshCw, PlusCircle, MinusCircle, History } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/Dialog.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import HistoriqueMouvementsModal from '../components/HistoriqueMouvementsModal.jsx';
import apiService from '../services/apiService.js';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import { Spinner } from '../components/ui/Spinner.jsx';

const UNITE_LABELS = { pieces: 'pièces', boite: 'boîtes', plaquette: 'plaquettes', sachet: 'sachets', flacon: 'flacons' };

export default function MedicinesPage() {
  const { devise } = useSettings();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, stock_bas: 0, expires: 0, expire_bientot: 0 });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filtre, setFiltre] = useState('tous');
  const [categorieFiltre, setCategorieFiltre] = useState('');
  const [sortBy, setSortBy] = useState(() => localStorage.getItem('medicines_sort_by') || '');
  const [sortOrder, setSortOrder] = useState(() => localStorage.getItem('medicines_sort_order') || 'asc');
  const [sortKey, setSortKey] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [viewingMedicine, setViewingMedicine] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, medicine: null });
  const [stockAdjust, setStockAdjust] = useState({ isOpen: false, medicine: null, mode: 'increase' });
  const [adjustForm, setAdjustForm] = useState({ unites: 'pieces', quantite: '', motif: '', plaquettesParBoite: '', comprimesParPlaquette: '' });
  const [movements, setMovements] = useState([]);
  const [movementsOpen, setMovementsOpen] = useState(false);
  const [historiqueOpen, setHistoriqueOpen] = useState(false);
  const [movementsLoading, setMovementsLoading] = useState(false);
  const [movementsMedicine, setMovementsMedicine] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const [formData, setFormData] = useState({
    nom: '',
    prix: '',
    quantite: '',
    seuil_alerte: '10',
    unite_vente: 'pieces',
    plaquettes_par_boite: '',
    comprimes_par_plaquette: '',
    date_expiration: '',
    description: ''
  });

  useEffect(() => {
    setPage(1);
  }, [search, filtre, sortBy, sortOrder, categorieFiltre]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await apiService.getMedicineCategories();
        if (res.success) setCategories(res.data || []);
      } catch (err) {
        // Silencieux pour les erreurs 403 (permissions)
        if (err?.response?.status !== 403) {
          console.error('Fetch categories error:', err);
        }
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = { page, per_page: 15, search };
        if (filtre === 'stock_bas') params.stock_bas = 'true';
        if (filtre === 'expire') params.expire = 'true';
        if (filtre === 'expire_bientot') params.expire_bientot = 'true';
        if (categorieFiltre) params.category = categorieFiltre;
        if (sortBy) { params.sort_by = sortBy; params.sort_order = sortOrder; }

        const [dataRes, statsRes] = await Promise.all([
          apiService.getMedicines(params),
          apiService.getStatistiquesMedicines()
        ]);

        if (dataRes.success) {
          setData(dataRes.data.data || []);
          setTotalPages(dataRes.data.last_page || 1);
        }
        if (statsRes.success) setStats(statsRes.data);
      } catch (err) {
        // Silencieux pour les erreurs 403 (permissions)
        if (err?.response?.status !== 403) {
          console.error('Fetch data error:', err);
          toast.error('Erreur de connexion au serveur');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [page, search, filtre, sortBy, sortOrder, sortKey, categorieFiltre]);

  const loadData = () => setSortKey((k) => k + 1);

  const handleAdd = () => {
    setEditingMedicine(null);
    setFormErrors({});
    setFormData({
      nom: '',
      prix: '',
      quantite: '',
      seuil_alerte: '10',
      unite_vente: 'pieces',
      plaquettes_par_boite: '',
      comprimes_par_plaquette: '',
      date_expiration: '',
      description: ''
    });
    setIsModalOpen(true);
  };

  // Nettoyer le format de date venant du backend (enlever la partie heure)
  const cleanDate = (val) => {
    if (!val) return '';
    return val.includes('T') ? val.split('T')[0] : val.split(' ')[0];
  };

  // Formatage des montants
  const formatNumber = (value) => {
    if (value === null || value === undefined || value === '') return '0';
    return Number(value).toLocaleString('fr-FR');
  };

  // Conversion du stock stocké (en pièces) vers l'unité de vente pour l'édition
  const toDisplayQuantity = (medicine) => {
    const qte = medicine.quantite ?? 0;
    const unite = medicine.unite_vente;
    if (unite === 'boite') {
      const ppb = parseInt(medicine.plaquettes_par_boite, 10);
      const cpp = parseInt(medicine.comprimes_par_plaquette, 10);
      if (ppb && cpp) return String(Math.floor(qte / (ppb * cpp)));
      return String(qte);
    }
    if (unite === 'plaquette') {
      const cpp = parseInt(medicine.comprimes_par_plaquette, 10);
      if (cpp) return String(Math.floor(qte / cpp));
      return String(qte);
    }
    return String(qte);
  };

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setFormErrors({});
    setFormData({
      nom: medicine.nom || '',
      prix: medicine.prix || '',
      quantite: toDisplayQuantity(medicine),
      seuil_alerte: medicine.seuil_alerte || '10',
      unite_vente: medicine.unite_vente || 'pieces',
      plaquettes_par_boite: medicine.plaquettes_par_boite || '',
      comprimes_par_plaquette: medicine.comprimes_par_plaquette || '',
      date_expiration: cleanDate(medicine.date_expiration),
      description: medicine.description || ''
    });
    setIsModalOpen(true);
  };

  const handleView = (medicine) => {
    setViewingMedicine(medicine);
    setIsDetailOpen(true);
  };

  const handleSave = async () => {
    const newErrors = {};
    if (!formData.nom?.trim()) newErrors.nom = 'Le nom est obligatoire';
    if (!formData.prix?.toString().trim()) newErrors.prix = 'Le prix est obligatoire';
    if (!formData.quantite?.toString().trim()) newErrors.quantite = 'La quantité est obligatoire';
    if (!formData.seuil_alerte?.toString().trim()) newErrors.seuil_alerte = "Le seuil d'alerte est obligatoire";
    if (formData.unite_vente === 'boite' && !formData.plaquettes_par_boite?.toString().trim()) newErrors.plaquettes_par_boite = 'Indiquez le nombre de plaquettes par boîte';
    if ((formData.unite_vente === 'boite' || formData.unite_vente === 'plaquette') && !formData.comprimes_par_plaquette?.toString().trim()) newErrors.comprimes_par_plaquette = 'Indiquez le nombre de comprimés par plaquette';
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast.error('Les champs obligatoires doivent être remplis');
      return;
    }
    setFormErrors({});

    const unite = formData.unite_vente || 'pieces';
    const ppb = formData.plaquettes_par_boite ? parseInt(formData.plaquettes_par_boite, 10) : null;
    const cpp = formData.comprimes_par_plaquette ? parseInt(formData.comprimes_par_plaquette, 10) : null;
    let quantiteTotale = parseInt(formData.quantite, 10) || 0;
    if (unite === 'boite' && ppb && cpp) {
      quantiteTotale = quantiteTotale * ppb * cpp;
    } else if (unite === 'plaquette' && cpp) {
      quantiteTotale = quantiteTotale * cpp;
    }

    try {
      const payload = {
        nom: formData.nom,
        prix: parseFloat(formData.prix),
        quantite: quantiteTotale,
        seuil_alerte: parseInt(formData.seuil_alerte),
        unite_vente: unite,
        plaquettes_par_boite: ppb,
        comprimes_par_plaquette: cpp,
        date_expiration: formData.date_expiration || null,
        description: formData.description || null
      };

      const res = editingMedicine
        ? await apiService.updateMedicine(editingMedicine.id, payload)
        : await apiService.createMedicine(payload);

      if (res.success) {
        toast.success(editingMedicine ? 'Médicament modifié' : 'Médicament créé');
        setIsModalOpen(false);
        loadData();
      } else {
        toast.error('Erreur lors de l\'opération');
      }
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleDeleteClick = (medicine) => {
    setDeleteConfirm({ isOpen: true, medicine });
  };

  const handleDeleteConfirm = async () => {
    const medicine = deleteConfirm.medicine;
    if (!medicine) return;
    try {
      const res = await apiService.deleteMedicine(medicine.id);
      if (res.success) {
        toast.success('Supprimé');
        loadData();
        setDeleteConfirm({ isOpen: false, medicine: null });
      } else {
        setDeleteConfirm({ isOpen: false, medicine: null });
        toast.error('Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Delete error:', err);
      setDeleteConfirm({ isOpen: false, medicine: null });
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleStockAdjustOpen = (medicine, mode) => {
    setStockAdjust({ isOpen: true, medicine, mode });
    setAdjustForm({ unites: 'pieces', quantite: '', motif: '', plaquettesParBoite: '', comprimesParPlaquette: '' });
  };

  const handleStockAdjustConfirm = async () => {
    const { medicine, mode } = stockAdjust;
    if (!medicine || !adjustForm.quantite) return;
    const qte = parseInt(adjustForm.quantite, 10);
    if (!qte || qte <= 0) {
      toast.error('Quantité invalide');
      return;
    }

    let totalUnites = qte;
    if (adjustForm.unites === 'boite') {
      const ppb = parseInt(adjustForm.plaquettesParBoite, 10);
      const cpp = parseInt(adjustForm.comprimesParPlaquette, 10);
      if (!ppb || !cpp) {
        toast.error('Veuillez remplir tous les champs de la boîte');
        return;
      }
      totalUnites = qte * ppb * cpp;
    } else if (adjustForm.unites === 'plaquette') {
      const cpp = parseInt(adjustForm.comprimesParPlaquette, 10);
      if (!cpp) {
        toast.error('Veuillez indiquer le nombre de comprimés par plaquette');
        return;
      }
      totalUnites = qte * cpp;
    }

    const operation = mode === 'increase' ? 'add' : 'subtract';

    try {
      const res = await apiService.put('/medicines/' + medicine.id + '/stock', {
        operation,
        quantite: totalUnites,
        stock_quantity: totalUnites,
        motif: adjustForm.motif || null,
      });
      if (res.success) {
        toast.success(mode === 'increase'
          ? `+${totalUnites} unité${totalUnites > 1 ? 's' : ''} ajouté${totalUnites > 1 ? 'es' : ''} au stock`
          : `-${totalUnites} unité${totalUnites > 1 ? 's' : ''} retiré${totalUnites > 1 ? 'es' : ''} du stock`);
        setStockAdjust({ isOpen: false, medicine: null, mode: 'increase' });
        loadData();
      } else {
        toast.error(res.message || 'Erreur lors de la mise à jour');
      }
    } catch (err) {
      console.error('Stock adjust error:', err);
      toast.error('Erreur de connexion au serveur');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  };

  const getStockBadge = (medicine) => {
    if (medicine.quantite <= medicine.seuil_alerte) {
      return <Badge className="bg-red-100 text-red-800 border-red-200">{medicine.quantite}</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800 border-green-200">{medicine.quantite}</Badge>;
  };

  const getExpirationBadge = (medicine) => {
    if (!medicine.date_expiration) return <span>-</span>;
    const expDate = new Date(medicine.date_expiration);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

    if (expDate < now) {
      return <Badge className="bg-red-100 text-red-800 border-red-200">Expiré</Badge>;
    }
    if (daysUntilExpiry <= 30) {
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Expire bientôt</Badge>;
    }
    return <span>{formatDate(medicine.date_expiration)}</span>;
  };

  const getStockStatusBadge = (medicine) => {
    if (medicine.quantite === 0) {
      return <Badge className="bg-red-100 text-red-800 border-red-200">Rupture</Badge>;
    }
    if (medicine.quantite <= medicine.seuil_alerte) {
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Stock bas</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800 border-green-200">En stock</Badge>;
  };

  const getExpirationStatusBadge = (medicine) => {
    if (!medicine.date_expiration) {
      return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Non définie</Badge>;
    }
    const expDate = new Date(medicine.date_expiration);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

    if (expDate < now) {
      return <Badge className="bg-red-100 text-red-800 border-red-200">Expiré</Badge>;
    }
    if (daysUntilExpiry <= 30) {
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">Expire bientôt</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800 border-green-200">Valide</Badge>;
  };

  const handleEditFromDetail = () => {
    setIsDetailOpen(false);
    handleEdit(viewingMedicine);
  };

  const handleViewMovements = async (medicine) => {
    setMovementsMedicine(medicine);
    setMovementsOpen(true);
    setMovementsLoading(true);
    setMovements([]);
    try {
      const res = await apiService.getMedicineStockMovements(medicine.id);
      if (res.success) setMovements(res.data.data || []);
    } catch (_) {}
    setMovementsLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Médicaments</h1>
          <p className="text-gray-600 mt-1">Gestion du stock des médicaments</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <ExportButton
            data={data.map(m => ({
              Nom: m.nom,
              Prix: m.prix,
              Quantité: m.quantite,
              'Seuil alerte': m.seuil_alerte,
              'Date expiration': m.date_expiration ? new Date(m.date_expiration).toLocaleDateString('fr-FR') : '-',
              Description: m.description || ''
            }))}
            fileName="medicaments"
            title="Liste des médicaments"
            variant="outline"
            size="default"
          />
          <Button
            variant="outline"
            onClick={() => setHistoriqueOpen(true)}
            className="flex items-center gap-2"
            title="Voir tout l'historique des mouvements de médicaments"
          >
            <History className="h-4 w-4 text-blue-600" />
            Historique des mouvements
          </Button>
          <Button onClick={handleAdd} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Ajouter
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.total)}</p>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Stock bas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className={`text-2xl font-bold ${stats.stock_bas > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                {formatNumber(stats.stock_bas)}
              </p>
              <AlertTriangle className={`h-8 w-8 ${stats.stock_bas > 0 ? 'text-orange-600' : 'text-gray-400'}`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Expirés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.expires)}</p>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Expirent bientôt</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.expire_bientot)}</p>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={filtre}
              onChange={(e) => setFiltre(e.target.value)}
              className="h-10 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="tous">Tous</option>
              <option value="stock_bas">Stock bas</option>
              <option value="expire">Expirés</option>
              <option value="expire_bientot">Expirent bientôt</option>
            </select>
            {categories.length > 0 && (
              <select
                value={categorieFiltre}
                onChange={(e) => setCategorieFiltre(e.target.value)}
                className="h-10 px-3 rounded-md border border-input bg-background text-sm min-w-[150px]"
              >
                <option value="">Toutes catégories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}
            <select
              value={sortBy ? sortBy + '|' + sortOrder : ''}
              onChange={(e) => {
                const val = e.target.value;
                if (!val) {
                  localStorage.setItem('medicines_sort_by', '');
                  localStorage.setItem('medicines_sort_order', 'asc');
                  setSortBy('');
                  setSortOrder('asc');
                } else {
                  const [by, order] = val.split('|');
                  localStorage.setItem('medicines_sort_by', by);
                  localStorage.setItem('medicines_sort_order', order);
                  setSortBy(by);
                  setSortOrder(order);
                }
                setSortKey((k) => k + 1);
              }}
              className="h-10 px-3 rounded-md border border-input bg-background text-sm min-w-[180px]"
            >
              <option value="">Tri par défaut</option>
              <option value="nom|asc">Nom (A-Z)</option>
              <option value="nom|desc">Nom (Z-A)</option>
              <option value="quantite|asc">Stock (croissant)</option>
              <option value="quantite|desc">Stock (décroissant)</option>
              <option value="prix|asc">Prix (croissant)</option>
              <option value="prix|desc">Prix (décroissant)</option>
              <option value="updated_at|desc">Modif. (récent → ancien)</option>
              <option value="updated_at|asc">Modif. (ancien → récent)</option>
              <option value="date_expiration|asc">Expiration (proche → lointain)</option>
              <option value="date_expiration|desc">Expiration (lointain → proche)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <Spinner size={32} className="mx-auto" />
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Aucun médicament trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Nom</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Prix ({devise})</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Quantité</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Seuil</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date expiration</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date ajout</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((medicine) => (
                    <tr key={medicine.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{medicine.nom}</td>
                      <td className="py-3 px-4">{formatNumber(medicine.prix)}</td>
                      <td className="py-3 px-4">{getStockBadge(medicine)}</td>
                      <td className="py-3 px-4">{medicine.seuil_alerte}</td>
                      <td className="py-3 px-4">{getExpirationBadge(medicine)}</td>
                      <td className="py-3 px-4">{formatDate(medicine.created_at)}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleStockAdjustOpen(medicine, 'increase')} className="flex items-center gap-1 text-green-600 hover:text-green-700 hover:bg-green-50" title="Augmenter le stock">
                            <PlusCircle className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleStockAdjustOpen(medicine, 'decrease')} className="flex items-center gap-1 text-orange-600 hover:text-orange-700 hover:bg-orange-50" title="Diminuer le stock">
                            <MinusCircle className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleViewMovements(medicine)} className="flex items-center gap-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50" title="Historique des mouvements">
                            <History className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleView(medicine)} className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleEdit(medicine)} className="flex items-center gap-1">
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteClick(medicine)} className="flex items-center gap-1 text-red-600 hover:text-red-700">
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Page {page} sur {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingMedicine ? 'Modifier le médicament' : 'Ajouter un médicament'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Nom <span className="text-red-500">*</span></label>
                <Input
                  value={formData.nom}
                  onChange={(e) => { setFormData({ ...formData, nom: e.target.value }); if (formErrors.nom) setFormErrors({ ...formErrors, nom: undefined }); }}
                  placeholder="Nom du médicament"
                  className={formErrors.nom ? 'border-red-500' : ''}
                />
                {formErrors.nom && <p className="text-red-500 text-sm mt-1">{formErrors.nom}</p>}
              </div>
              <div>
                <label className="text-sm font-medium">Prix ({devise}) <span className="text-red-500">*</span></label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.prix}
                  onChange={(e) => { setFormData({ ...formData, prix: e.target.value }); if (formErrors.prix) setFormErrors({ ...formErrors, prix: undefined }); }}
                  placeholder="0.00"
                  className={formErrors.prix ? 'border-red-500' : ''}
                />
                {formErrors.prix && <p className="text-red-500 text-sm mt-1">{formErrors.prix}</p>}
              </div>
              <div>
                <label className="text-sm font-medium">
                  Quantité{formData.unite_vente && formData.unite_vente !== 'pieces' ? ` (en ${UNITE_LABELS[formData.unite_vente]})` : ''} <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  value={formData.quantite}
                  onChange={(e) => { setFormData({ ...formData, quantite: e.target.value }); if (formErrors.quantite) setFormErrors({ ...formErrors, quantite: undefined }); }}
                  placeholder="0"
                  className={formErrors.quantite ? 'border-red-500' : ''}
                />
                {formErrors.quantite && <p className="text-red-500 text-sm mt-1">{formErrors.quantite}</p>}
              </div>
              <div>
                <label className="text-sm font-medium">Unité</label>
                <select
                  value={formData.unite_vente}
                  onChange={(e) => setFormData({ ...formData, unite_vente: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="pieces">Par pièces</option>
                  <option value="boite">Par boîte</option>
                  <option value="plaquette">Par plaquette</option>
                  <option value="sachet">Par sachet</option>
                  <option value="flacon">Par flacon</option>
                </select>
              </div>
              {formData.unite_vente === 'boite' && (
                <div className="space-y-3 pl-3 border-l-2 border-blue-200">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Plaquettes par boîte <span className="text-red-500">*</span></label>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Ex: 4"
                      value={formData.plaquettes_par_boite}
                      onChange={(e) => { setFormData({ ...formData, plaquettes_par_boite: e.target.value }); if (formErrors.plaquettes_par_boite) setFormErrors({ ...formErrors, plaquettes_par_boite: undefined }); }}
                      className={formErrors.plaquettes_par_boite ? 'border-red-500' : ''}
                    />
                    {formErrors.plaquettes_par_boite && <p className="text-red-500 text-sm mt-1">{formErrors.plaquettes_par_boite}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Comprimés par plaquette <span className="text-red-500">*</span></label>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Ex: 7"
                      value={formData.comprimes_par_plaquette}
                      onChange={(e) => { setFormData({ ...formData, comprimes_par_plaquette: e.target.value }); if (formErrors.comprimes_par_plaquette) setFormErrors({ ...formErrors, comprimes_par_plaquette: undefined }); }}
                      className={formErrors.comprimes_par_plaquette ? 'border-red-500' : ''}
                    />
                    {formErrors.comprimes_par_plaquette && <p className="text-red-500 text-sm mt-1">{formErrors.comprimes_par_plaquette}</p>}
                  </div>
                </div>
              )}
              {formData.unite_vente === 'plaquette' && (
                <div className="pl-3 border-l-2 border-green-200">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Comprimés par plaquette <span className="text-red-500">*</span></label>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Ex: 7"
                      value={formData.comprimes_par_plaquette}
                      onChange={(e) => { setFormData({ ...formData, comprimes_par_plaquette: e.target.value }); if (formErrors.comprimes_par_plaquette) setFormErrors({ ...formErrors, comprimes_par_plaquette: undefined }); }}
                      className={formErrors.comprimes_par_plaquette ? 'border-red-500' : ''}
                    />
                    {formErrors.comprimes_par_plaquette && <p className="text-red-500 text-sm mt-1">{formErrors.comprimes_par_plaquette}</p>}
                  </div>
                </div>
              )}
              <div>
                <label className="text-sm font-medium">Seuil d'alerte <span className="text-red-500">*</span></label>
                <Input
                  type="number"
                  min="0"
                  value={formData.seuil_alerte}
                  onChange={(e) => { setFormData({ ...formData, seuil_alerte: e.target.value }); if (formErrors.seuil_alerte) setFormErrors({ ...formErrors, seuil_alerte: undefined }); }}
                  placeholder="10"
                  className={formErrors.seuil_alerte ? 'border-red-500' : ''}
                />
                {formErrors.seuil_alerte && <p className="text-red-500 text-sm mt-1">{formErrors.seuil_alerte}</p>}
              </div>
              <div>
                <label className="text-sm font-medium">Date expiration</label>
                <Input
                  type="date"
                  value={formData.date_expiration}
                  onChange={(e) => setFormData({ ...formData, date_expiration: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Description..."
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Annuler</Button>
                <Button onClick={handleSave}>{editingMedicine ? 'Mettre à jour' : 'Enregistrer'}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Modal Detail */}
      {isDetailOpen && viewingMedicine && (
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span className="flex-1">{viewingMedicine.nom}</span>
                <button onClick={() => setIsDetailOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex gap-2">
                {getStockStatusBadge(viewingMedicine)}
                {getExpirationStatusBadge(viewingMedicine)}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Prix :</span>
                  <span className="font-medium">{formatNumber(viewingMedicine.prix)} {devise}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quantité :</span>
                  <span className="font-medium">
                    {viewingMedicine.quantite} {viewingMedicine.unite_vente && viewingMedicine.unite_vente !== 'pieces' ? UNITE_LABELS[viewingMedicine.unite_vente] : 'unités'}
                  </span>
                </div>
                {viewingMedicine.unite_vente === 'boite' && viewingMedicine.plaquettes_par_boite && viewingMedicine.comprimes_par_plaquette && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Conditionnement :</span>
                    <span className="font-medium">
                      {viewingMedicine.plaquettes_par_boite} plaquette{viewingMedicine.plaquettes_par_boite > 1 ? 's' : ''}/boîte · {viewingMedicine.comprimes_par_plaquette} comprimé{viewingMedicine.comprimes_par_plaquette > 1 ? 's' : ''}/plaquette
                    </span>
                  </div>
                )}
                {viewingMedicine.unite_vente === 'plaquette' && viewingMedicine.comprimes_par_plaquette && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Conditionnement :</span>
                    <span className="font-medium">
                      {viewingMedicine.comprimes_par_plaquette} comprimé{viewingMedicine.comprimes_par_plaquette > 1 ? 's' : ''}/plaquette
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Seuil d'alerte :</span>
                  <span className="font-medium">{viewingMedicine.seuil_alerte}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date d'ajout :</span>
                  <span className="font-medium">{formatDate(viewingMedicine.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date expiration :</span>
                  <span className="font-medium">{formatDate(viewingMedicine.date_expiration)}</span>
                </div>
              </div>
              {viewingMedicine.description && (
                <div>
                  <span className="text-gray-600">Description :</span>
                  <p className="mt-1 text-sm">{viewingMedicine.description}</p>
                </div>
              )}
              <div className="flex gap-2 justify-end">
                <Button onClick={handleEditFromDetail}>Modifier</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, medicine: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le médicament"
        message={`Êtes-vous sûr de vouloir supprimer "${deleteConfirm.medicine?.nom || ''}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* Modal Historique des mouvements */}
      <Dialog open={movementsOpen} onOpenChange={(v) => { if (!v) setMovementsOpen(false); }}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-blue-600" />
              Historique des mouvements — {movementsMedicine?.nom || ''}
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            {movementsLoading ? (
              <div className="text-center py-8">
                <Spinner size={24} className="mx-auto" />
                <p className="text-gray-500 text-sm mt-2">Chargement...</p>
              </div>
            ) : movements.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <History className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>Aucun mouvement enregistré</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-gray-600">Date</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-600">Type</th>
                      <th className="text-right py-2 px-3 font-medium text-gray-600">Qté</th>
                      <th className="text-right py-2 px-3 font-medium text-gray-600">Avant</th>
                      <th className="text-right py-2 px-3 font-medium text-gray-600">Après</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-600">Motif</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.map((m) => (
                      <tr key={m.id} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-500 whitespace-nowrap">
                          {m.created_at ? new Date(m.created_at).toLocaleString('fr-FR') : '-'}
                        </td>
                        <td className="py-2 px-3">
                          <Badge variant="outline" className={
                            m.type === 'entree' ? 'bg-green-50 text-green-700 border-green-200' :
                            m.type === 'sortie' ? 'bg-red-50 text-red-700 border-red-200' :
                            'bg-gray-50 text-gray-700 border-gray-200'
                          }>{m.type_libelle || m.type}</Badge>
                        </td>
                        <td className="py-2 px-3 text-right font-medium">{m.quantite}</td>
                        <td className="py-2 px-3 text-right text-gray-500">{m.stock_avant}</td>
                        <td className="py-2 px-3 text-right font-medium">{m.stock_apres}</td>
                        <td className="py-2 px-3 text-gray-500">{m.motif || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal ajustement stock */}
      <Dialog open={stockAdjust.isOpen} onOpenChange={(v) => { if (!v) setStockAdjust({ isOpen: false, medicine: null, mode: 'increase' }); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {stockAdjust.mode === 'increase' ? (
                <PlusCircle className="h-5 w-5 text-green-600" />
              ) : (
                <MinusCircle className="h-5 w-5 text-orange-600" />
              )}
              {stockAdjust.mode === 'increase' ? 'Augmenter le stock' : 'Diminuer le stock'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-gray-600">
              <strong>{stockAdjust.medicine?.nom}</strong> — Stock actuel : <strong>{stockAdjust.medicine?.quantite ?? 0}</strong>
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unité</label>
              <select
                value={adjustForm.unites}
                onChange={(e) => setAdjustForm({ ...adjustForm, unites: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pieces">Par pièces</option>
                <option value="boite">Par boîte</option>
                <option value="plaquette">Par plaquette</option>
                <option value="sachet">Par sachet</option>
                <option value="flacon">Par flacon</option>
              </select>
            </div>

            {adjustForm.unites === 'boite' && (
              <div className="space-y-3 pl-3 border-l-2 border-blue-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Plaquettes par boîte <span className="text-red-500">*</span></label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Ex: 4"
                    value={adjustForm.plaquettesParBoite}
                    onChange={(e) => setAdjustForm({ ...adjustForm, plaquettesParBoite: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comprimés par plaquette <span className="text-red-500">*</span></label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Ex: 7"
                    value={adjustForm.comprimesParPlaquette}
                    onChange={(e) => setAdjustForm({ ...adjustForm, comprimesParPlaquette: e.target.value })}
                  />
                </div>
              </div>
            )}

            {adjustForm.unites === 'plaquette' && (
              <div className="pl-3 border-l-2 border-green-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comprimés par plaquette <span className="text-red-500">*</span></label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Ex: 7"
                    value={adjustForm.comprimesParPlaquette}
                    onChange={(e) => setAdjustForm({ ...adjustForm, comprimesParPlaquette: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantité <span className="text-red-500">*</span></label>
              <Input
                type="number"
                min="1"
                placeholder="Entrez la quantité"
                value={adjustForm.quantite}
                onChange={(e) => setAdjustForm({ ...adjustForm, quantite: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Motif (optionnel)</label>
              <Input
                placeholder="Ex: Réapprovisionnement, retour patient..."
                value={adjustForm.motif}
                onChange={(e) => setAdjustForm({ ...adjustForm, motif: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setStockAdjust({ isOpen: false, medicine: null, mode: 'increase' })}>
              Annuler
            </Button>
            <Button onClick={handleStockAdjustConfirm} className={stockAdjust.mode === 'increase' ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-600 hover:bg-orange-700'}>
              {stockAdjust.mode === 'increase' ? 'Ajouter' : 'Retirer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Historique GLOBAL des mouvements (tous médicaments) */}
      <HistoriqueMouvementsModal
        open={historiqueOpen}
        onOpenChange={setHistoriqueOpen}
      />
    </div>
  );
}