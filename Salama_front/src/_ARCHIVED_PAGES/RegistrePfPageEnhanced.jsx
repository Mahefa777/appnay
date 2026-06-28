import { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Calendar, 
  Clock, 
  User, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  ChevronDown,
  ArrowUpDown,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Download,
  FileSpreadsheet,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../components/ui/DropdownMenu.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';
import api from '../services/api.js';

export default function RegistrePfPageEnhanced() {
  const { user } = useAuth();
  const [registres, setRegistres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [selectedRegistre, setSelectedRegistre] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  // États pour les filtres
  const [filters, setFilters] = useState({
    date_debut: '',
    date_fin: '',
    rdv_status: 'all'
  });

  // États pour le tri
  const [sortBy, setSortBy] = useState('date_registre');
  const [sortOrder, setSortOrder] = useState('desc');

  const [formData, setFormData] = useState({
    nom_et_prenom: '',
    age: '',
    add_tel_prof: '',
    produit_ddr: '',
    ddr_pourcent: '',
    rdv: '',
    date_registre: new Date().toISOString().split('T')[0]
  });

  // Charger les registres PF
  useEffect(() => {
    fetchRegistres();
  }, [filters, sortBy, sortOrder]);

  // Fonction pour récupérer les registres PF avec filtres
  const fetchRegistres = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      // Ajouter les filtres aux paramètres
      if (filters.date_debut) params.append('date_debut', filters.date_debut);
      if (filters.date_fin) params.append('date_fin', filters.date_fin);
      if (filters.rdv_status !== 'all') params.append('rdv_status', filters.rdv_status);
      if (searchTerm) params.append('search', searchTerm);
      
      // Ajouter le tri
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);

      const { data } = await api.get(`/registre-pf?${params}`);
      if (data.success) {
        setRegistres(data.data.data || data.data);
      } else {
        toast.error('Erreur lors du chargement des registres PF');
      }
    } catch (error) {
      console.error('Error fetching registres PF:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Recherche en temps réel
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchRegistres();
    }, 300); // Délai de 300ms pour éviter trop de requêtes

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      date_debut: '',
      date_fin: '',
      rdv_status: 'all'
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

  // Soumettre le formulaire
  const handleSubmit = async () => {
    if (!formData.nom_et_prenom) {
      toast.error('Veuillez remplir le nom et prénom');
      return;
    }
    
    try {
      const { data } = await api.post('/registre-pf', formData);
      if (data.success) {
        toast.success('Entrée ajoutée avec succès');
        fetchRegistres();
        setIsAddDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || 'Erreur lors de l\'ajout');
      }
    } catch (error) {
      console.error('Error creating registre PF:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      nom_et_prenom: '',
      age: '',
      add_tel_prof: '',
      produit_ddr: '',
      ddr_pourcent: '',
      rdv: '',
      date_registre: new Date().toISOString().split('T')[0]
    });
  };

  // Obtenir le badge de statut RDV
  const getRdvStatusBadge = (registre) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rdvDate = registre.rdv ? new Date(registre.rdv) : null;
    
    if (!rdvDate) {
      return <Badge className="bg-gray-100 text-gray-700">Non planifié</Badge>;
    }
    
    rdvDate.setHours(0, 0, 0, 0);
    
    if (rdvDate < today) {
      return (
        <Badge className="bg-red-100 text-red-700">
          <XCircle className="w-3 h-3 mr-1" />
          En retard
        </Badge>
      );
    } else if (rdvDate.getTime() === today.getTime()) {
      return (
        <Badge className="bg-yellow-100 text-yellow-700">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Aujourd'hui
        </Badge>
      );
    } else if (rdvDate <= new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)) {
      return (
        <Badge className="bg-blue-100 text-blue-700">
          <Clock className="w-3 h-3 mr-1" />
          Bientôt
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3 mr-1" />
          À venir
        </Badge>
      );
    }
  };

  // Exporter les données
  const exportData = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.date_debut) params.append('date_debut', filters.date_debut);
      if (filters.date_fin) params.append('date_fin', filters.date_fin);
      if (searchTerm) params.append('search', searchTerm);

      const { data } = await api.get(`/registre-pf/export?${params}`);
      if (data.success) {
        // Créer et télécharger le fichier CSV
        const csvContent = [
          Object.keys(data.data[0]).join(','),
          ...data.data.map(row => Object.values(row).map(val => `"${val}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', data.filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Export réussi');
      } else {
        toast.error('Erreur lors de l\'export');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Erreur lors de l\'export');
    }
  };

  // Voir les détails d'un registre
  const viewRegistre = (registre) => {
    setSelectedRegistre(registre);
    setIsViewDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Chargement des registres PF...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Registre PF</h1>
          <p className="text-gray-500">Gérez le registre de planification familiale.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchRegistres} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button variant="outline" onClick={exportData}>
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700">
                <Plus className="mr-2 h-4 w-4" /> Nouvelle entrée
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Nouvelle entrée - Registre PF</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Nom et Prénom *</label>
                    <Input
                      value={formData.nom_et_prenom}
                      onChange={(e) => setFormData({...formData, nom_et_prenom: e.target.value})}
                      placeholder="Nom et prénom"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Âge</label>
                    <Input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      placeholder="Âge"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">AAM / Tel / Prof</label>
                  <Input
                    value={formData.add_tel_prof}
                    onChange={(e) => setFormData({...formData, add_tel_prof: e.target.value})}
                    placeholder="Adresse, téléphone, profession..."
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Produit / DDR</label>
                    <Input
                      value={formData.produit_ddr}
                      onChange={(e) => setFormData({...formData, produit_ddr: e.target.value})}
                      placeholder="Produit ou DDR"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">DDR %</label>
                    <Input
                      value={formData.ddr_pourcent}
                      onChange={(e) => setFormData({...formData, ddr_pourcent: e.target.value})}
                      placeholder="% DDR"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Date du registre</label>
                    <Input
                      type="date"
                      value={formData.date_registre}
                      onChange={(e) => setFormData({...formData, date_registre: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Rendez-vous</label>
                    <Input
                      type="date"
                      value={formData.rdv}
                      onChange={(e) => setFormData({...formData, rdv: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Ajouter</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher une entrée..."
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
                    {(filters.date_debut || filters.date_fin || filters.rdv_status !== 'all') && (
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
                      <label className="text-sm font-medium">Statut RDV</label>
                      <select
                        value={filters.rdv_status}
                        onChange={(e) => setFilters({...filters, rdv_status: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les statuts</option>
                        <option value="en_retard">En retard</option>
                        <option value="aujourdhui">Aujourd'hui</option>
                        <option value="bientot">Bientôt (3 jours)</option>
                        <option value="a_venir">À venir</option>
                        <option value="non_planifie">Non planifié</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Période</label>
                      <div className="grid grid-cols-2 gap-4 mt-1">
                        <div>
                          <Input
                            type="date"
                            value={filters.date_debut}
                            onChange={(e) => setFilters({...filters, date_debut: e.target.value})}
                            placeholder="Début"
                          />
                        </div>
                        <div>
                          <Input
                            type="date"
                            value={filters.date_fin}
                            onChange={(e) => setFilters({...filters, date_fin: e.target.value})}
                            placeholder="Fin"
                          />
                        </div>
                      </div>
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
              {registres.length} entrée{registres.length > 1 ? 's' : ''}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau des registres PF */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Informations</TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleSort('date_registre')}
                    className="h-auto p-0 font-semibold"
                  >
                    Date registre
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Produit/DDR</TableHead>
                <TableHead>Rendez-vous</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registres.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Aucune entrée trouvée</p>
                  </TableCell>
                </TableRow>
              ) : (
                registres.map((registre) => (
                  <TableRow key={registre.id}>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{registre.nom_et_prenom}</div>
                        {registre.age && (
                          <div className="text-sm text-gray-500">
                            {registre.age} ans
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {registre.add_tel_prof && (
                        <div className="text-sm text-gray-600 max-w-xs truncate">
                          {registre.add_tel_prof}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        {new Date(registre.date_registre).toLocaleDateString('fr-FR')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {registre.produit_ddr && (
                          <div className="text-sm font-medium">{registre.produit_ddr}</div>
                        )}
                        {registre.ddr_pourcent && (
                          <div className="text-xs text-gray-500">
                            DDR: {registre.ddr_pourcent}%
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {registre.rdv ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          {new Date(registre.rdv).toLocaleDateString('fr-FR')}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Non planifié</span>
                      )}
                    </TableCell>
                    <TableCell>{getRdvStatusBadge(registre)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => viewRegistre(registre)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Voir les détails
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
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

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de l'entrée</DialogTitle>
          </DialogHeader>
          {selectedRegistre && (
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Nom et Prénom</label>
                <p className="font-medium">{selectedRegistre.nom_et_prenom}</p>
              </div>

              {selectedRegistre.age && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Âge</label>
                  <p className="font-medium">{selectedRegistre.age} ans</p>
                </div>
              )}

              {selectedRegistre.add_tel_prof && (
                <div>
                  <label className="text-sm font-medium text-gray-500">AAM / Tel / Prof</label>
                  <p className="font-medium">{selectedRegistre.add_tel_prof}</p>
                </div>
              )}

              {selectedRegistre.produit_ddr && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Produit / DDR</label>
                  <p className="font-medium">{selectedRegistre.produit_ddr}</p>
                </div>
              )}

              {selectedRegistre.ddr_pourcent && (
                <div>
                  <label className="text-sm font-medium text-gray-500">DDR %</label>
                  <p className="font-medium">{selectedRegistre.ddr_pourcent}%</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Date registre</label>
                  <p className="font-medium">
                    {new Date(selectedRegistre.date_registre).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Rendez-vous</label>
                  <p className="font-medium">
                    {selectedRegistre.rdv 
                      ? new Date(selectedRegistre.rdv).toLocaleDateString('fr-FR')
                      : 'Non planifié'
                    }
                  </p>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
