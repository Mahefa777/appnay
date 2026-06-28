import { useState, useEffect, useMemo } from 'react';
import { Users, UserPlus, Search, Filter, MoreVertical, Mail, Phone, Calendar, Shield, Clock, ChevronDown, Building, GraduationCap, Briefcase, ArrowUpDown, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../components/ui/DropdownMenu.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';
import api from '../services/api.js';

export default function PersonnelPageEnhanced() {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  
  // États pour les filtres
  const [filters, setFilters] = useState({
    status: 'all',
    role: 'all',
    specialization: '',
    department: '',
    hire_date_from: '',
    hire_date_to: ''
  });

  // États pour le tri
  const [sortBy, setSortBy] = useState('last_name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    role: 'nurse',
    specialization: '',
    department: '',
    hire_date: new Date().toISOString().split('T')[0],
    salary: '',
    address: '',
    status: 'active'
  });

  // Charger les données du personnel
  useEffect(() => {
    fetchStaff();
  }, [filters, sortBy, sortOrder]);

  // Fonction pour récupérer le personnel avec filtres
  const fetchStaff = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      // Ajouter les filtres aux paramètres
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.role !== 'all') params.append('role', filters.role);
      if (filters.specialization) params.append('specialization', filters.specialization);
      if (filters.department) params.append('department', filters.department);
      if (filters.hire_date_from) params.append('hire_date_from', filters.hire_date_from);
      if (filters.hire_date_to) params.append('hire_date_to', filters.hire_date_to);
      if (searchTerm) params.append('search', searchTerm);
      
      // Ajouter le tri
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);

      const { data } = await api.get(`/staff?${params}`);
      if (data.success) {
        setStaff(data.data.data || data.data);
      } else {
        toast.error('Erreur lors du chargement du personnel');
      }
    } catch (error) {
      console.error('Error fetching staff:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Recherche en temps réel
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchStaff();
    }, 300); // Délai de 300ms pour éviter trop de requêtes

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      status: 'all',
      role: 'all',
      specialization: '',
      department: '',
      hire_date_from: '',
      hire_date_to: ''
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
    if (!formData.first_name || !formData.last_name || !formData.email) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    
    try {
      const { data } = await api.post('/staff', formData);
      if (data.success) {
        toast.success('Employé ajouté avec succès');
        fetchStaff();
        setIsAddDialogOpen(false);
        resetForm();
      } else {
        toast.error(data.message || 'Erreur lors de l\'ajout');
      }
    } catch (error) {
      console.error('Error adding staff:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      role: 'nurse',
      specialization: '',
      department: '',
      hire_date: new Date().toISOString().split('T')[0],
      salary: '',
      address: '',
      status: 'active'
    });
  };

  // Obtenir le badge pour le rôle
  const getRoleBadge = (role) => {
    const roleConfig = {
      admin: { color: 'bg-red-100 text-red-700', icon: Shield, label: 'Admin' },
      doctor: { color: 'bg-blue-100 text-blue-700', icon: GraduationCap, label: 'Médecin' },
      nurse: { color: 'bg-green-100 text-green-700', icon: Users, label: 'Infirmier' },
      pharmacist: { color: 'bg-purple-100 text-purple-700', icon: Shield, label: 'Pharmacien' },
      receptionist: { color: 'bg-orange-100 text-orange-700', icon: Users, label: 'Secrétaire' },
      technician: { color: 'bg-gray-100 text-gray-700', icon: Briefcase, label: 'Technicien' }
    };
    
    const config = roleConfig[role] || { color: 'bg-gray-100 text-gray-700', icon: Users, label: role };
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.color} hover:${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  // Obtenir le badge de statut
  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-700', label: 'Actif' },
      inactive: { color: 'bg-red-100 text-red-700', label: 'Inactif' },
      on_leave: { color: 'bg-yellow-100 text-yellow-700', label: 'En congé' }
    };
    
    const config = statusConfig[status] || statusConfig.active;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Chargement du personnel...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Personnel</h1>
          <p className="text-gray-500">Gérez les membres de votre équipe et leurs accès.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchStaff} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <UserPlus className="mr-2 h-4 w-4" /> Ajouter un membre
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nouveau membre du personnel</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Prénom *</label>
                  <Input 
                    value={formData.first_name}
                    onChange={e => setFormData({...formData, first_name: e.target.value})}
                    placeholder="Prénom"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Nom *</label>
                  <Input 
                    value={formData.last_name}
                    onChange={e => setFormData({...formData, last_name: e.target.value})}
                    placeholder="Nom"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Email *</label>
                  <Input 
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="email@exemple.com"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Téléphone</label>
                  <Input 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="+261 XX XXX XX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Rôle *</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="doctor">Médecin</option>
                    <option value="nurse">Infirmier</option>
                    <option value="pharmacist">Pharmacien</option>
                    <option value="receptionist">Secrétaire</option>
                    <option value="technician">Technicien</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Spécialisation</label>
                  <Input 
                    value={formData.specialization}
                    onChange={e => setFormData({...formData, specialization: e.target.value})}
                    placeholder="Spécialisation"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Département</label>
                  <Input 
                    value={formData.department}
                    onChange={e => setFormData({...formData, department: e.target.value})}
                    placeholder="Département"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Date d'embauche</label>
                  <Input 
                    type="date"
                    value={formData.hire_date}
                    onChange={e => setFormData({...formData, hire_date: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Adresse</label>
                <textarea
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  placeholder="Adresse complète"
                  className="w-full h-20 px-3 py-2 border border-input rounded-md bg-background text-sm"
                />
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
                  placeholder="Rechercher un employé..."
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
                    {(filters.status !== 'all' || filters.role !== 'all' || filters.specialization || filters.department) && (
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
                      <label className="text-sm font-medium">Statut</label>
                      <select
                        value={filters.status}
                        onChange={(e) => setFilters({...filters, status: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les statuts</option>
                        <option value="active">Actifs</option>
                        <option value="inactive">Inactifs</option>
                        <option value="on_leave">En congé</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Rôle</label>
                      <select
                        value={filters.role}
                        onChange={(e) => setFilters({...filters, role: e.target.value})}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm mt-1"
                      >
                        <option value="all">Tous les rôles</option>
                        <option value="doctor">Médecins</option>
                        <option value="nurse">Infirmiers</option>
                        <option value="pharmacist">Pharmaciens</option>
                        <option value="receptionist">Secrétaires</option>
                        <option value="technician">Techniciens</option>
                        <option value="admin">Admins</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Spécialisation</label>
                      <Input
                        value={filters.specialization}
                        onChange={(e) => setFilters({...filters, specialization: e.target.value})}
                        placeholder="Filtrer par spécialisation"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Département</label>
                      <Input
                        value={filters.department}
                        onChange={(e) => setFilters({...filters, department: e.target.value})}
                        placeholder="Filtrer par département"
                        className="mt-1"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Date d'embauche (début)</label>
                        <Input
                          type="date"
                          value={filters.hire_date_from}
                          onChange={(e) => setFilters({...filters, hire_date_from: e.target.value})}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Date d'embauche (fin)</label>
                        <Input
                          type="date"
                          value={filters.hire_date_to}
                          onChange={(e) => setFilters({...filters, hire_date_to: e.target.value})}
                          className="mt-1"
                        />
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
              {staff.length} employé{staff.length > 1 ? 's' : ''}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau du personnel */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employé</TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleSort('role')}
                    className="h-auto p-0 font-semibold"
                  >
                    Rôle
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleSort('hire_date')}
                    className="h-auto p-0 font-semibold"
                  >
                    Date d'embauche
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Aucun employé trouvé</p>
                  </TableCell>
                </TableRow>
              ) : (
                staff.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={employee.avatar} />
                          <AvatarFallback>
                            {employee.first_name?.[0]}{employee.last_name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            {employee.first_name} {employee.last_name}
                          </div>
                          {employee.specialization && (
                            <div className="text-sm text-gray-500">
                              {employee.specialization}
                            </div>
                          )}
                          {employee.department && (
                            <div className="text-xs text-gray-400 flex items-center gap-1">
                              <Building className="h-3 w-3" />
                              {employee.department}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getRoleBadge(employee.role)}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {employee.email && (
                          <div className="flex items-center gap-1 text-sm">
                            <Mail className="h-3 w-3 text-gray-400" />
                            {employee.email}
                          </div>
                        )}
                        {employee.phone && (
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3 text-gray-400" />
                            {employee.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        {new Date(employee.hire_date).toLocaleDateString('fr-FR')}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(employee.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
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
    </div>
  );
}
