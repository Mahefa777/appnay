import { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Edit, 
  Search, 
  Check, 
  X, 
  RefreshCw, 
  Tag, 
  DollarSign, 
  Clock 
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../components/ui/Modal.jsx';
import apiService from '../services/apiService.js';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';

export default function BillingCatalogSettingsPage() {
  const { devise } = useSettings();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modal Create/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    price: '',
    category: '',
    description: '',
    duration_minutes: '',
  });

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getBillingCatalog();
      if (res.success && res.data) {
        setServices(res.data);
      }
    } catch (err) {
      toast.error('Erreur lors du chargement du catalogue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const handleOpenModal = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        code: service.code || '',
        name: service.name || '',
        price: service.price || '',
        category: service.category || '',
        description: service.description || '',
        duration_minutes: service.duration_minutes || '',
      });
    } else {
      setEditingService(null);
      setFormData({
        code: '',
        name: '',
        price: '',
        category: 'Consultation',
        description: '',
        duration_minutes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.code || !formData.name || formData.price === '') {
      toast.error('Veuillez remplir les champs obligatoires (Code, Nom, Prix)');
      return;
    }

    try {
      if (editingService) {
        const res = await apiService.updateBillingService(editingService.id, formData);
        if (res.success) {
          toast.success('Prestation modifiée avec succès');
          setIsModalOpen(false);
          fetchCatalog();
        } else {
          toast.error(res.message || 'Erreur lors de la mise à jour');
        }
      } else {
        const res = await apiService.createBillingService(formData);
        if (res.success) {
          toast.success('Prestation ajoutée au catalogue');
          setIsModalOpen(false);
          fetchCatalog();
        } else {
          toast.error(res.message || 'Erreur lors de la création');
        }
      }
    } catch (err) {
      toast.error('Une erreur est survenue');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await apiService.toggleBillingServiceStatus(id);
      if (res.success) {
        toast.success('Statut mis à jour');
        fetchCatalog();
      }
    } catch (err) {
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.code?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter ? s.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(services.map((s) => s.category).filter(Boolean)));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Catalogue des Tarifs & Prestations</h1>
          <p className="text-sm text-slate-500 mt-1">
            Définition des tarifs officiels appliqués automatiquement lors de la réalisation des actes médicaux.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchCatalog} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button size="sm" onClick={() => handleOpenModal()} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau tarif
          </Button>
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-3 items-center flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Rechercher par libellé ou code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Tableau du catalogue */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code Acte</TableHead>
                <TableHead>Libellé de la prestation</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead className="text-right">Tarif unitaire</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                    Chargement des tarifs...
                  </TableCell>
                </TableRow>
              ) : filteredServices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                    Aucune prestation trouvée.
                  </TableCell>
                </TableRow>
              ) : (
                filteredServices.map((service) => (
                  <TableRow key={service.id} className="hover:bg-slate-50/80">
                    <TableCell className="font-mono text-xs font-bold text-slate-800">
                      {service.code || '-'}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">{service.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-slate-50 text-slate-600">
                        {service.category || 'Général'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-emerald-700">
                      {Number(service.price).toLocaleString('fr-FR')} {devise || 'Ar'}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => handleToggleStatus(service.id)}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                          service.is_active
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {service.is_active ? 'Actif' : 'Inactif'}
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenModal(service)}>
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        Modifier
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal Création / Édition */}
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <ModalHeader>
            <h3 className="text-lg font-bold text-slate-900">
              {editingService ? 'Modifier la prestation' : 'Nouvelle prestation au catalogue'}
            </h3>
          </ModalHeader>
          <form onSubmit={handleSave}>
            <ModalBody className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Code Prestation *
                  </label>
                  <Input
                    placeholder="ex: CONS-GEN, NFS, GLYC"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Catégorie
                  </label>
                  <Input
                    placeholder="ex: Consultation, Laboratoire, Soins"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Nom / Libellé de l'acte *
                </label>
                <Input
                  placeholder="ex: Consultation de médecine générale"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Tarif unitaire ({devise || 'Ar'}) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Description (optionnel)
                </label>
                <Input
                  placeholder="Détails ou indications sur l'acte"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {editingService ? 'Enregistrer les modifications' : 'Créer la prestation'}
              </Button>
            </ModalFooter>
          </form>
        </Modal>
      )}
    </div>
  );
}
