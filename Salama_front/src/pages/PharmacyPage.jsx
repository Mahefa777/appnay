import { useState, useEffect } from 'react';
import { ConfirmModal } from '../components/ui/Modal.jsx';
import { Building2, Users, Package, Phone, Mail, MapPin, Clock, Plus, Search, Edit2, Trash2, Eye, ToggleLeft, ToggleRight, UserPlus, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import api from '../services/api.js';
import { Spinner } from '../components/ui/Spinner.jsx';

export default function PharmacyPage() {
  const { devise } = useSettings();
  const { personnel } = usePersonnel();
  const [pharmacies, setPharmacies] = useState([]);
  const [pharmaciens, setPharmaciens] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, pharmacy: null });
  const [pharmErrors, setPharmErrors] = useState({});
  
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    pharmacien_id: '',
    telephone: '',
    email: '',
    adresse: '',
    heures_ouverture: {
      Lundi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Mardi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Mercredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Jeudi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Vendredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Samedi: { ouvert: true, ouverture: '08:00', fermeture: '12:00' },
      Dimanche: { ouvert: false, ouverture: '08:00', fermeture: '12:00' }
    },
    actif: true
  });

  useEffect(() => {
    fetchPharmacies();
    fetchPharmaciens();
  }, []);

  const fetchPharmacies = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/pharmacies');
      if (data.success) {
        setPharmacies(data.data.data || data.data);
      } else {
        toast.error('Erreur lors du chargement des pharmacies');
      }
    } catch (error) {
      console.error('Error fetching pharmacies:', error);
      toast.error('Erreur de connexion au serveur');
      setPharmacies([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPharmaciens = async () => {
    try {
      const { data } = await api.get('/pharmacies/pharmaciens');
      if (data.success) {
        setPharmaciens(data.data);
      }
    } catch (error) {
      console.error('Error fetching pharmaciens:', error);
      toast.error('Erreur de connexion au serveur');
      setPharmaciens([]);
    }
  };

  const filteredPharmacies = pharmacies.filter(pharmacy => {
    const matchesSearch = pharmacy.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pharmacy.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pharmacy.adresse?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || 
                        (filterStatus === 'actif' && pharmacy.actif) ||
                        (filterStatus === 'inactif' && !pharmacy.actif);
    
    return matchesSearch && matchesStatus;
  });

  const handleSave = async () => {
    if (!formData.nom?.trim()) {
      setPharmErrors({ nom: 'Le nom de la pharmacie est obligatoire' });
      toast.error('Le nom de la pharmacie est obligatoire');
      return;
    }
    setPharmErrors({});

    const payload = {
      ...formData,
      pharmacien_id: formData.pharmacien_id ? Number(formData.pharmacien_id) : null,
      heures_ouverture: typeof formData.heures_ouverture === 'object' 
        ? JSON.stringify(formData.heures_ouverture) 
        : formData.heures_ouverture
    };
    
    try {
      const { data } = isEditDialogOpen
        ? await api.put(`/pharmacies/${selectedPharmacy.id}`, payload)
        : await api.post('/pharmacies', payload);

      if (data.success) {
        toast.success(isEditDialogOpen ? 'Pharmacie mise à jour avec succès' : 'Pharmacie créée avec succès');
        fetchPharmacies();
        setIsAddDialogOpen(false);
        setIsEditDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || 'Erreur lors de l\'opération');
      }
    } catch (error) {
      console.error('Error saving pharmacy:', error);
      const valErrors = error.response?.data?.errors;
      if (valErrors) {
        const firstMsg = Object.values(valErrors).flat()[0];
        toast.error(firstMsg || 'Erreur de validation');
      } else {
        toast.error(error.response?.data?.message || 'Erreur lors de l\'enregistrement');
      }
    }
  };

  const handleToggleStatus = async (pharmacy) => {
    try {
      const { data } = await api.put(`/pharmacies/${pharmacy.id}/toggle-status`);
      if (data.success) {
        toast.success('Statut de la pharmacie mis à jour');
        fetchPharmacies();
      } else {
        toast.error('Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleDeleteClick = (pharmacy) => {
    setDeleteConfirm({ isOpen: true, pharmacy });
  };

  const handleDeleteConfirm = async () => {
    const pharmacy = deleteConfirm.pharmacy;
    if (!pharmacy) return;
    
    try {
      const { data } = await api.delete(`/pharmacies/${pharmacy.id}`);
      if (data.success) {
        toast.success('Pharmacie supprimée avec succès');
        fetchPharmacies();
        setDeleteConfirm({ isOpen: false, pharmacy: null });
      } else {
        setDeleteConfirm({ isOpen: false, pharmacy: null });
        toast.error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Error deleting pharmacy:', error);
      setDeleteConfirm({ isOpen: false, pharmacy: null });
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleAssignPharmacien = async () => {
    if (!selectedPharmacy || !formData.pharmacien_id) {
      setPharmErrors({ pharmacien_id: 'Veuillez sélectionner un pharmacien' });
      toast.error('Veuillez sélectionner un pharmacien');
      return;
    }
    setPharmErrors({});
    
    try {
      const { data } = await api.put(`/pharmacies/${selectedPharmacy.id}/assign-pharmacien`, {
        pharmacien_id: formData.pharmacien_id
      });
      if (data.success) {
        toast.success('Pharmacien assigné avec succès');
        fetchPharmacies();
        setIsAssignDialogOpen(false);
        setSelectedPharmacy(null);
        setFormData(prev => ({ ...prev, pharmacien_id: '' }));
      } else {
        toast.error(data.message || 'Erreur lors de l\'assignation');
      }
    } catch (error) {
      console.error('Error assigning pharmacist:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      description: '',
      pharmacien_id: '',
      telephone: '',
      email: '',
      adresse: '',
      heures_ouverture: {
        Lundi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Mardi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Mercredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Jeudi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Vendredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Samedi: { ouvert: true, ouverture: '08:00', fermeture: '12:00' },
        Dimanche: { ouvert: false, ouverture: '08:00', fermeture: '12:00' }
      },
      actif: true
    });
  };

  const openEditDialog = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    let parsedHeures = pharmacy.heures_ouverture;
    if (typeof parsedHeures === 'string') {
      try {
        parsedHeures = JSON.parse(parsedHeures);
      } catch (e) {
        parsedHeures = null;
      }
    }
    setFormData({
      nom: pharmacy.nom,
      description: pharmacy.description || '',
      pharmacien_id: pharmacy.pharmacien_id || '',
      telephone: pharmacy.telephone || '',
      email: pharmacy.email || '',
      adresse: pharmacy.adresse || '',
      heures_ouverture: parsedHeures || {
        Lundi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Mardi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Mercredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Jeudi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Vendredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
        Samedi: { ouvert: true, ouverture: '08:00', fermeture: '12:00' },
        Dimanche: { ouvert: false, ouverture: '08:00', fermeture: '12:00' }
      },
      actif: pharmacy.actif
    });
    setIsEditDialogOpen(true);
  };

  const openAssignDialog = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setFormData(prev => ({ ...prev, pharmacien_id: pharmacy.pharmacien_id || '' }));
    setIsAssignDialogOpen(true);
  };

  const getStatusBadge = (pharmacy) => {
    return pharmacy.actif 
      ? <Badge className="bg-green-100 text-green-800">Actif</Badge>
      : <Badge className="bg-red-100 text-red-800">Inactif</Badge>;
  };

  const getOpenStatusBadge = (pharmacy) => {
    const isOpen = pharmacy.est_ouvert;
    return isOpen 
      ? <Badge className="bg-green-100 text-green-800">Ouvert</Badge>
      : <Badge className="bg-gray-100 text-gray-800">Fermé</Badge>;
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <Spinner size={32} className="mx-auto" />
        <p className="mt-2 text-gray-500">Chargement des pharmacies...</p>
      </div>
    );
  }

  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Pharmacies</h1>
          <p className="text-gray-500">Gestion des pharmacies, pharmaciens et leurs informations.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchPharmacies} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700">
                <Plus className="mr-2 h-4 w-4" /> Ajouter une pharmacie
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Ajouter une nouvelle pharmacie</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Nom de la pharmacie <span className="text-red-500">*</span></label>
                <Input
                  value={formData.nom}
                  onChange={(e) => { setFormData({...formData, nom: e.target.value}); if (pharmErrors.nom) setPharmErrors({ ...pharmErrors, nom: undefined }); }}
                  placeholder="Nom de la pharmacie"
                  className={pharmErrors.nom ? 'border-red-500' : ''}
                />
                {pharmErrors.nom && <p className="text-red-500 text-sm mt-1">{pharmErrors.nom}</p>}
              </div>

              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Description de la pharmacie"
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Téléphone</label>
                  <Input
                    value={formData.telephone}
                    onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                    placeholder="+261 XX XXX XX"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="email@pharmacie.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Adresse</label>
                <Input
                  value={formData.adresse}
                  onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                  placeholder="Adresse complète"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Pharmacien responsable</label>
                <select
                  value={formData.pharmacien_id}
                  onChange={(e) => setFormData({...formData, pharmacien_id: e.target.value})}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Sélectionner un pharmacien</option>
                  {pharmaciens.map(pharmacien => (
                    <option key={pharmacien.id} value={pharmacien.id}>
                      {pharmacien.first_name} {pharmacien.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Ajouter</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher une pharmacie..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded p-2"
          >
            <option value="all">Tous les statuts</option>
            <option value="actif">Actifs</option>
            <option value="inactif">Inactifs</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredPharmacies.length} pharmacie{filteredPharmacies.length > 1 ? 's' : ''}
        </div>
        <Button variant="outline" onClick={resetFilters} size="sm">
          Réinitialiser
        </Button>
      </div>

      <div className="grid gap-4">
        {filteredPharmacies.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune pharmacie trouvée</p>
            </CardContent>
          </Card>
        ) : (
          filteredPharmacies.map((pharmacy) => (
            <Card key={pharmacy.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    <Building2 className="h-8 w-8 text-teal-600" />
                    <div>
                      <CardTitle className="text-lg">{pharmacy.nom}</CardTitle>
                      <div className="flex gap-4 text-sm text-gray-500 mt-1">
                        {pharmacy.pharmacien_nom && (
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {pharmacy.pharmacien_nom}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {pharmacy.adresse || 'Adresse non spécifiée'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(pharmacy)}
                    {getOpenStatusBadge(pharmacy)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {pharmacy.description && (
                  <p className="text-gray-600 mb-4">{pharmacy.description}</p>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      Contact
                    </div>
                    <div className="text-sm font-medium">
                      {pharmacy.telephone || 'Non spécifié'}
                    </div>
                    {pharmacy.email && (
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {pharmacy.email}
                      </div>
                    )}
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Horaires
                    </div>
                    <div className="text-sm font-medium">
                      Lun-Ven: 8h-18h
                    </div>
                    <div className="text-xs text-gray-500">
                      Sam: 8h-12h, Dim: Fermé
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <Package className="h-3 w-3" />
                      Médicaments
                    </div>
                    <div className="text-sm font-medium">
                      {pharmacy.nb_medicaments || 0} produits
                    </div>
                    <div className="text-xs text-gray-500">
                      Valeur stock: {(pharmacy.valeur_stock || 0).toLocaleString()} {devise}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => openAssignDialog(pharmacy)}
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    Assigner
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => openEditDialog(pharmacy)}
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Modifier
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleToggleStatus(pharmacy)}
                  >
                    {pharmacy.actif ? <ToggleRight className="h-3 w-3" /> : <ToggleLeft className="h-3 w-3" />}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleDeleteClick(pharmacy)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Dialog pour modifier */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier la pharmacie</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Nom de la pharmacie *</label>
              <Input
                value={formData.nom}
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                placeholder="Nom de la pharmacie"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Description de la pharmacie"
                className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Téléphone</label>
                <Input
                  value={formData.telephone}
                  onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                  placeholder="+261 XX XXX XX"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="email@pharmacie.com"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Adresse</label>
              <Input
                value={formData.adresse}
                onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                placeholder="Adresse complète"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Pharmacien responsable</label>
              <select
                value={formData.pharmacien_id}
                onChange={(e) => setFormData({...formData, pharmacien_id: e.target.value})}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option value="">Sélectionner un pharmacien</option>
                {pharmaciens.map(pharmacien => (
                  <option key={pharmacien.id} value={pharmacien.id}>
                    {pharmacien.first_name} {pharmacien.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Annuler</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Mettre à jour</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog pour assigner un pharmacien */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assigner un pharmacien</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Pharmacie</label>
              <Input
                value={selectedPharmacy?.nom || ''}
                disabled
                className="bg-gray-50"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Pharmacien responsable <span className="text-red-500">*</span></label>
              <select
                value={formData.pharmacien_id}
                onChange={(e) => { setFormData({...formData, pharmacien_id: e.target.value}); if (pharmErrors.pharmacien_id) setPharmErrors({ ...pharmErrors, pharmacien_id: undefined }); }}
                className={"w-full h-10 px-3 rounded-md border bg-background text-sm" + (pharmErrors.pharmacien_id ? ' border-red-500' : ' border-input')}
              >
                <option value="">Sélectionner un pharmacien</option>
                {pharmaciens.map(pharmacien => (
                  <option key={pharmacien.id} value={pharmacien.id}>
                    {pharmacien.first_name} {pharmacien.last_name}
                  </option>
                ))}
              </select>
              {pharmErrors.pharmacien_id && <p className="text-red-500 text-sm mt-1">{pharmErrors.pharmacien_id}</p>}
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>Annuler</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleAssignPharmacien}>Assigner</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, pharmacy: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer la pharmacie"
        message={`Êtes-vous sûr de vouloir supprimer la pharmacie "${deleteConfirm.pharmacy?.nom || ''}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
      />
    </div>
  );
}