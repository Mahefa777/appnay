import { useState, useEffect } from 'react';
import { ConfirmModal } from '../components/ui/Modal.jsx';
import { 
  Package, 
  AlertTriangle, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  DollarSign, 
  Filter, 
  Download, 
  Bell, 
  CheckCircle, 
  XCircle,
  ChevronDown,
  ArrowUpDown,
  MoreVertical,
  Eye,
  TrendingUp,
  TrendingDown,
  Clock,
  Shield,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../components/ui/DropdownMenu.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';
import api from '../services/api.js';

export default function MedicinesPageEnhanced() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [stockAlerts, setStockAlerts] = useState({
    low_stock: [],
    out_of_stock: [],
    expiring_soon: [],
    expired: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isStockDialogOpen, setIsStockDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, medicine: null });

  // États pour les filtres
  const [filters, setFilters] = useState({
    category: 'all',
    status: 'all',
    pharmacy: 'all',
    requires_prescription: 'all'
  });

  // États pour le tri
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [formData, setFormData] = useState({
    name: '',
    generic_name: '',
    category: '',
    description: '',
    dosage_form: '',
    strength: '',
    price: 0,
    stock_quantity: 0,
    min_stock_level: 10,
    manufacturer: '',
    batch_number: '',
    expiry_date: '',
    pharmacy_id: '',
    requires_prescription: false,
    is_active: true
  });

  const [stockFormData, setStockFormData] = useState({
    stock_quantity: 0,
    operation: 'set'
  });

  const [validationErrors, setValidationErrors] = useState({});

  // Charger les médicaments
  useEffect(() => {
    fetchMedicines();
    fetchCategories();
    fetchPharmacies();
    fetchStockAlerts();
  }, [filters, sortBy, sortOrder]);

  // Fonction pour récupérer les médicaments avec filtres
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      // Ajouter les filtres aux paramètres
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.pharmacy !== 'all') params.append('pharmacy_id', filters.pharmacy);
      if (filters.status === 'low_stock') params.append('low_stock', 'true');
      if (filters.status === 'out_of_stock') params.append('out_of_stock', 'true');
      if (filters.requires_prescription !== 'all') params.append('requires_prescription', filters.requires_prescription === 'true');
      if (searchTerm) params.append('search', searchTerm);
      
      // Ajouter le tri
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);

      const { data } = await api.get(`/medicines?${params}`);
      if (data.success) {
        setMedicines(data.data.data || data.data);
      } else {
        toast.error('Erreur lors du chargement des médicaments');
      }
    } catch (error) {
      console.error('Error fetching medicines:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Charger les catégories
  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/medicines/categories');
      if (data.success) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Charger les pharmacies
  const fetchPharmacies = async () => {
    try {
      const { data } = await api.get('/pharmacies');
      if (data.success) {
        setPharmacies(data.data.data || data.data);
      }
    } catch (error) {
      console.error('Error fetching pharmacies:', error);
    }
  };

  // Charger les alertes de stock
  const fetchStockAlerts = async () => {
    try {
      const { data } = await api.get('/medicines/stock-alerts');
      if (data.success) {
        setStockAlerts(data.data);
      }
    } catch (error) {
      console.error('Error fetching stock alerts:', error);
    }
  };

  // Recherche en temps réel
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchMedicines();
    }, 300); // Délai de 300ms pour éviter trop de requêtes

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Validation en temps réel du formulaire (déclenchée quand formData change)
  useEffect(() => {
    const handler = setTimeout(async () => {
      // Ne pas valider si aucun champ saisi
      if (!formData.name && !formData.price && !formData.stock_quantity && !formData.dosage_form) return;
      try {
        const payload = {
          id: selectedMedicine?.id,
          name: formData.name,
          prix: formData.price,
          price: formData.price,
          stock_quantity: formData.stock_quantity,
          quantite: formData.stock_quantity,
          min_stock_level: formData.min_stock_level,
          seuil_alerte: formData.min_stock_level,
          expiry_date: formData.expiry_date,
          date_expiration: formData.expiry_date,
        };
        const { data } = await api.post('/medicines/validate', payload);
        if (data.success) {
          setValidationErrors(data.data.errors || {});
        }
      } catch (e) {
        // ignore validation network errors
      }
    }, 350);

    return () => clearTimeout(handler);
  }, [formData, selectedMedicine]);

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      category: 'all',
      status: 'all',
      pharmacy: 'all',
      requires_prescription: 'all'
    });
  };

  // Gérer le changement de tri
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Filtrer les médicaments par onglet
  const getFilteredMedicines = () => {
    switch (activeTab) {
      case 'low_stock':
        return medicines.filter(m => m.stock_quantity <= m.min_stock_level && m.stock_quantity > 0);
      case 'out_of_stock':
        return medicines.filter(m => m.stock_quantity === 0);
      case 'expiring':
        return medicines.filter(m => {
          if (!m.expiry_date) return false;
          const expiryDate = new Date(m.expiry_date);
          const thirtyDaysFromNow = new Date();
          thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
          return expiryDate <= thirtyDaysFromNow && expiryDate > new Date();
        });
      case 'expired':
        return medicines.filter(m => {
          if (!m.expiry_date) return false;
          return new Date(m.expiry_date) < new Date();
        });
      default:
        return medicines;
    }
  };

  // Obtenir le badge de statut de stock
  const getStockStatusBadge = (medicine) => {
    if (medicine.stock_quantity === 0) {
      return (
        <Badge className="bg-red-100 text-red-700">
          <XCircle className="w-3 h-3 mr-1" />
          Rupture
        </Badge>
      );
    } else if (medicine.stock_quantity <= medicine.min_stock_level) {
      return (
        <Badge className="bg-yellow-100 text-yellow-700">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Stock bas
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3 mr-1" />
          En stock
        </Badge>
      );
    }
  };

  // Obtenir le badge d'expiration
  const getExpiryBadge = (medicine) => {
    if (!medicine.expiry_date) return null;
    
    const expiryDate = new Date(medicine.expiry_date);
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    if (expiryDate < today) {
      return (
        <Badge className="bg-red-100 text-red-700">
          <Clock className="w-3 h-3 mr-1" />
          Expiré
        </Badge>
      );
    } else if (expiryDate <= thirtyDaysFromNow) {
      return (
        <Badge className="bg-orange-100 text-orange-700">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Expire bientôt
        </Badge>
      );
    }
    
    return null;
  };

  // Soumettre le formulaire
  const handleSubmit = async () => {
    if (!formData.name || !formData.dosage_form) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    
    try {
      const { data } = isEditDialogOpen
        ? await api.put(`/medicines/${selectedMedicine.id}`, formData)
        : await api.post('/medicines', formData);

      if (data.success) {
        toast.success(isEditDialogOpen ? 'Médicament mis à jour' : 'Médicament créé');
        fetchMedicines();
        setIsAddDialogOpen(false);
        setIsEditDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || 'Erreur lors de l\'opération');
      }
    } catch (error) {
      console.error('Error saving medicine:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Mettre à jour le stock
  const handleStockUpdate = async () => {
    if (!selectedMedicine) return;
    
    try {
      const { data } = await api.put(`/medicines/${selectedMedicine.id}/stock`, stockFormData);
      if (data.success) {
        toast.success('Stock mis à jour avec succès');
        fetchMedicines();
        setIsStockDialogOpen(false);
        setStockFormData({ stock_quantity: 0, operation: 'set' });
      } else {
        toast.error(data.message || 'Erreur lors de la mise à jour du stock');
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      name: '',
      generic_name: '',
      category: '',
      description: '',
      dosage_form: '',
      strength: '',
      price: 0,
      stock_quantity: 0,
      min_stock_level: 10,
      manufacturer: '',
      batch_number: '',
      expiry_date: '',
      pharmacy_id: '',
      requires_prescription: false,
      is_active: true
    });
  };

  // Ouvrir le dialogue de modification
  const openEditDialog = (medicine) => {
    setSelectedMedicine(medicine);
    setFormData({
      name: medicine.name,
      generic_name: medicine.generic_name || '',
      category: medicine.category || '',
      description: medicine.description || '',
      dosage_form: medicine.dosage_form,
      strength: medicine.strength || '',
      price: medicine.price,
      stock_quantity: medicine.stock_quantity,
      min_stock_level: medicine.min_stock_level,
      manufacturer: medicine.manufacturer || '',
      batch_number: medicine.batch_number || '',
      expiry_date: medicine.expiry_date || '',
      pharmacy_id: medicine.pharmacy_id || '',
      requires_prescription: medicine.requires_prescription || false,
      is_active: medicine.is_active
    });
    setIsEditDialogOpen(true);
  };

  // Ouvrir le dialogue de stock
  const openStockDialog = (medicine) => {
    setSelectedMedicine(medicine);
    setStockFormData({
      stock_quantity: medicine.stock_quantity,
      operation: 'set'
    });
    setIsStockDialogOpen(true);
  };

  // Supprimer un médicament
  const handleDeleteClick = (medicine) => {
    setDeleteConfirm({ isOpen: true, medicine });
  };

  const handleDeleteConfirm = async () => {
    const medicine = deleteConfirm.medicine;
    if (!medicine) return;
    
    try {
      const { data } = await api.delete(`/medicines/${medicine.id}`);
      if (data.success) {
        toast.success('Médicament supprimé avec succès');
        fetchMedicines();
        setDeleteConfirm({ isOpen: false, medicine: null });
      } else {
        setDeleteConfirm({ isOpen: false, medicine: null });
        toast.error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Error deleting medicine:', error);
      setDeleteConfirm({ isOpen: false, medicine: null });
      toast.error('Erreur de connexion au serveur');
    }
  };

  const filteredMedicines = getFilteredMedicines();

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Chargement des médicaments...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Médicaments</h1>
          <p className="text-gray-500">Gérez l'inventaire des médicaments et les alertes de stock.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchMedicines}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <Plus className="mr-2 h-4 w-4" /> Nouveau médicament
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nouveau médicament</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Nom *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Nom du médicament"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Nom générique</label>
                  <Input
                    value={formData.generic_name}
                    onChange={(e) => setFormData({...formData, generic_name: e.target.value})}
                    placeholder="Nom générique"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Catégorie</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Forme posologique *</label>
                  <Input
                    value={formData.dosage_form}
                    onChange={(e) => setFormData({...formData, dosage_form: e.target.value})}
                    placeholder="Comprimé, sirop, etc."
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Force</label>
                  <Input
                    value={formData.strength}
                    onChange={(e) => setFormData({...formData, strength: e.target.value})}
                    placeholder="500mg"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Prix *</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                    placeholder="0.00"
                    className="mt-1"
                  />
                  {(validationErrors.prix || validationErrors.price) && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.prix ? validationErrors.prix[0] : validationErrors.price[0]}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium">Stock initial *</label>
                  <Input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({...formData, stock_quantity: parseInt(e.target.value)})}
                    placeholder="0"
                    className="mt-1"
                  />
                  {(validationErrors.quantite || validationErrors.stock_quantity) && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.quantite ? validationErrors.quantite[0] : validationErrors.stock_quantity[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Stock minimum *</label>
                  <Input
                    type="number"
                    value={formData.min_stock_level}
                    onChange={(e) => setFormData({...formData, min_stock_level: parseInt(e.target.value)})}
                    placeholder="10"
                    className="mt-1"
                  />
                  {(validationErrors.seuil_alerte || validationErrors.min_stock_level) && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.seuil_alerte ? validationErrors.seuil_alerte[0] : validationErrors.min_stock_level[0]}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium">Fabricant</label>
                  <Input
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
                    placeholder="Nom du fabricant"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Numéro de lot</label>
                  <Input
                    value={formData.batch_number}
                    onChange={(e) => setFormData({...formData, batch_number: e.target.value})}
                    placeholder="Lot #"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Date d'expiration</label>
                  <Input
                    type="date"
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
                    className="mt-1"
                  />
                  {(validationErrors.date_expiration || validationErrors.expiry_date) && (
                    <p className="text-sm text-red-600 mt-1">{validationErrors.date_expiration ? validationErrors.date_expiration[0] : validationErrors.expiry_date[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Description du médicament..."
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm mt-1"
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.requires_prescription}
                    onChange={(e) => setFormData({...formData, requires_prescription: e.target.checked})}
                  />
                  <span className="text-sm">Nécessite une ordonnance</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  />
                  <span className="text-sm">Actif</span>
                </label>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Ajouter</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques et alertes */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{medicines.length}</div>
                <div className="text-sm text-gray-500">Total médicaments</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {medicines.filter(m => m.stock_quantity > m.min_stock_level).length}
                </div>
                <div className="text-sm text-gray-500">En stock</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stockAlerts.low_stock_count || 0}</div>
                <div className="text-sm text-gray-500">Stock bas</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stockAlerts.out_of_stock_count || 0}</div>
                <div className="text-sm text-gray-500">Rupture</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barre de recherche et filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un médicament..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filtres
                    {(filters.category !== 'all' || filters.status !== 'all' || filters.pharmacy !== 'all' || filters.requires_prescription !== 'all') && (
                      <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Filtres avancés</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <label className="text-sm font-medium">Catégorie</label>
                      <select
                        value={filters.category}
                        onChange={(e) => setFilters({...filters, category: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Toutes les catégories</option>
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Pharmacie</label>
                      <select
                        value={filters.pharmacy}
                        onChange={(e) => setFilters({...filters, pharmacy: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Toutes les pharmacies</option>
                        {pharmacies.map(pharmacy => (
                          <option key={pharmacy.id} value={pharmacy.id}>{pharmacy.nom}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Statut de stock</label>
                      <select
                        value={filters.status}
                        onChange={(e) => setFilters({...filters, status: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les statuts</option>
                        <option value="low_stock">Stock bas</option>
                        <option value="out_of_stock">Rupture de stock</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Ordonnance</label>
                      <select
                        value={filters.requires_prescription}
                        onChange={(e) => setFilters({...filters, requires_prescription: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous</option>
                        <option value="true">Avec ordonnance</option>
                        <option value="false">Sans ordonnance</option>
                      </select>
                    </div>

                    <div className="flex gap-2 justify-end pt-2">
                      <Button variant="outline" onClick={resetFilters}>Réinitialiser</Button>
                      <Button onClick={() => setIsFilterDialogOpen(false)}>Appliquer</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="text-sm text-gray-500">
              {filteredMedicines.length} médicament{filteredMedicines.length > 1 ? 's' : ''}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="low_stock" className="relative">
            Stock bas
            {stockAlerts.low_stock_count > 0 && (
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-500 rounded-full"></div>
            )}
          </TabsTrigger>
          <TabsTrigger value="out_of_stock" className="relative">
            Rupture
            {stockAlerts.out_of_stock_count > 0 && (
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>
            )}
          </TabsTrigger>
          <TabsTrigger value="expiring">Expire bientôt</TabsTrigger>
          <TabsTrigger value="expired">Expirés</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Médicament</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        onClick={() => handleSort('stock_quantity')}
                        className="h-auto p-0 font-semibold"
                      >
                        Stock
                        <ArrowUpDown className="ml-1 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        onClick={() => handleSort('price')}
                        className="h-auto p-0 font-semibold"
                      >
                        Prix
                        <ArrowUpDown className="ml-1 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Expiration</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMedicines.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>Aucun médicament trouvé</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMedicines.map((medicine) => (
                      <TableRow key={medicine.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{medicine.name}</div>
                            {medicine.generic_name && (
                              <div className="text-sm text-gray-500">{medicine.generic_name}</div>
                            )}
                            {medicine.strength && (
                              <div className="text-xs text-gray-400">{medicine.strength}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {medicine.category ? (
                            <Badge variant="outline">{medicine.category}</Badge>
                          ) : (
                            <span className="text-gray-400">Non catégorisé</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{medicine.stock_quantity}</div>
                            <div className="text-xs text-gray-500">
                              Min: {medicine.min_stock_level}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-gray-400" />
                            <span className="font-medium">{medicine.price}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {getStockStatusBadge(medicine)}
                            {medicine.requires_prescription && (
                              <Badge variant="outline" className="text-xs">
                                <Shield className="w-3 h-3 mr-1" />
                                Ordonnance
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {getExpiryBadge(medicine)}
                            {medicine.expiry_date && (
                              <div className="text-xs text-gray-500">
                                {new Date(medicine.expiry_date).toLocaleDateString('fr-FR')}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openStockDialog(medicine)}>
                                <Package className="mr-2 h-4 w-4" />
                                Modifier stock
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openEditDialog(medicine)}>
                                <Edit2 className="mr-2 h-4 w-4" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteClick(medicine)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog pour modifier le stock */}
      <Dialog open={isStockDialogOpen} onOpenChange={setIsStockDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier le stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Médicament</label>
              <Input
                value={selectedMedicine?.name || ''}
                disabled
                className="bg-gray-50 mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Stock actuel</label>
              <Input
                value={selectedMedicine?.stock_quantity || 0}
                disabled
                className="bg-gray-50 mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Opération</label>
              <select
                value={stockFormData.operation}
                onChange={(e) => setStockFormData({...stockFormData, operation: e.target.value})}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
              >
                <option value="set">Définir</option>
                <option value="add">Ajouter</option>
                <option value="subtract">Retirer</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Quantité</label>
              <Input
                type="number"
                value={stockFormData.stock_quantity}
                onChange={(e) => setStockFormData({...stockFormData, stock_quantity: parseInt(e.target.value)})}
                placeholder="Quantité"
                className="mt-1"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsStockDialogOpen(false)}>
                Annuler
              </Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleStockUpdate}>
                Mettre à jour
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog pour modifier */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier le médicament</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Même formulaire que pour l'ajout mais pré-rempli */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Nom *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Nom du médicament"
                  className="mt-1"
                />
                {(validationErrors.nom || validationErrors.name) && (
                  <p className="text-sm text-red-600 mt-1">{validationErrors.nom ? validationErrors.nom[0] : validationErrors.name[0]}</p>
                )}
                {(validationErrors.nom || validationErrors.name) && (
                  <p className="text-sm text-red-600 mt-1">{validationErrors.nom ? validationErrors.nom[0] : validationErrors.name[0]}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium">Nom générique</label>
                <Input
                  value={formData.generic_name}
                  onChange={(e) => setFormData({...formData, generic_name: e.target.value})}
                  placeholder="Nom générique"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Catégorie</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Forme posologique *</label>
                <Input
                  value={formData.dosage_form}
                  onChange={(e) => setFormData({...formData, dosage_form: e.target.value})}
                  placeholder="Comprimé, sirop, etc."
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Force</label>
                <Input
                  value={formData.strength}
                  onChange={(e) => setFormData({...formData, strength: e.target.value})}
                  placeholder="500mg"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Prix *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                  placeholder="0.00"
                  className="mt-1"
                />
                {(validationErrors.prix || validationErrors.price) && (
                  <p className="text-sm text-red-600 mt-1">{validationErrors.prix ? validationErrors.prix[0] : validationErrors.price[0]}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium">Stock *</label>
                <Input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({...formData, stock_quantity: parseInt(e.target.value)})}
                  placeholder="0"
                  className="mt-1"
                />
                {(validationErrors.quantite || validationErrors.stock_quantity) && (
                  <p className="text-sm text-red-600 mt-1">{validationErrors.quantite ? validationErrors.quantite[0] : validationErrors.stock_quantity[0]}</p>
                )}
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Annuler
              </Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>
                Mettre à jour
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, medicine: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le médicament"
        message={`Êtes-vous sûr de vouloir supprimer "${deleteConfirm.medicine?.name || ''}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
      />
    </div>
  );
}
