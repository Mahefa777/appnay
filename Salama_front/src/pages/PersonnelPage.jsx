import { useState } from 'react';
import { Users, UserPlus, Search, MoreVertical, Mail, Phone, Calendar, Shield, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';

export default function PersonnelPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    role: 'nurse',
    phone: '',
    email: '',
    schedule: 'Lun - Ven: 08h - 17h',
    specialization: '',
    department: '',
    hireDate: new Date().toISOString().split('T')[0]
  });

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = () => {
    if (!formData.name || !formData.email) {
      toast.error('Veuillez remplir le nom et l\'email');
      return;
    }
    
    addEmployee(formData);
    setIsAddDialogOpen(false);
    setFormData({
      name: '',
      role: 'nurse',
      phone: '',
      email: '',
      schedule: 'Lun - Ven: 08h - 17h',
      specialization: '',
      department: '',
      hireDate: new Date().toISOString().split('T')[0]
    });
    toast.success('Employé ajouté avec succès');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><Shield className="w-3 h-3 mr-1" /> Admin</Badge>;
      case 'doctor': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Médecin</Badge>;
      case 'nurse': return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Infirmier</Badge>;
      case 'pharmacist': return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">Pharmacien</Badge>;
      case 'secretary': return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">Secrétaire</Badge>;
      default: return <Badge variant="outline">{role}</Badge>;
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'actif') {
      return <div className="w-2 h-2 bg-green-500 rounded-full"></div>;
    }
    return <div className="w-2 h-2 bg-gray-400 rounded-full"></div>;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Personnel</h1>
          <p className="text-gray-500">Gérez les membres de votre équipe et leurs accès.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <UserPlus className="mr-2 h-4 w-4" /> Ajouter un membre
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Nouveau membre du personnel</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom complet</label>
                <Input 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Nom et prénom"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rôle</label>
                  <select 
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                  >
                    <option value="doctor">Médecin</option>
                    <option value="nurse">Infirmier</option>
                    <option value="pharmacist">Pharmacien</option>
                    <option value="secretary">Secrétaire</option>
                    <option value="manager">Gestionnaire</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Département</label>
                  <Input 
                    value={formData.department}
                    onChange={e => setFormData({...formData, department: e.target.value})}
                    placeholder="Ex: Urgences, Pédiatrie..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input 
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Téléphone</label>
                  <Input 
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="+261 34 00 000 00"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Spécialisation</label>
                <Input 
                  value={formData.specialization}
                  onChange={e => setFormData({...formData, specialization: e.target.value})}
                  placeholder="Ex: Cardiologie, Pédiatrie..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date d'embauche</label>
                  <Input 
                    type="date"
                    value={formData.hireDate}
                    onChange={e => setFormData({...formData, hireDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Horaire</label>
                  <Input 
                    value={formData.schedule}
                    onChange={e => setFormData({...formData, schedule: e.target.value})}
                    placeholder="Lun - Ven: 08h - 17h"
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

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher un employé..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="text-sm text-gray-500">
          {filteredEmployees.length} employé{filteredEmployees.length > 1 ? 's' : ''}
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employé</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Département</TableHead>
              <TableHead>Horaire</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  {searchTerm ? 'Aucun employé trouvé pour la recherche' : 'Aucun employé enregistré'}
                </TableCell>
              </TableRow>
            ) : (
              filteredEmployees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={employee.avatar} />
                        <AvatarFallback>
                          {employee.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{employee.name}</div>
                        {employee.specialization && (
                          <div className="text-sm text-gray-500">{employee.specialization}</div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Mail className="h-3 w-3 text-gray-400" />
                        {employee.email}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Phone className="h-3 w-3" />
                        {employee.phone || 'Non renseigné'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getRoleBadge(employee.role)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {employee.department || <span className="text-gray-400">Non assigné</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Clock className="h-3 w-3" />
                      {employee.schedule}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(employee.status || 'actif')}
                      <span className="text-sm text-gray-600">Actif</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{employees.length}</div>
                <div className="text-sm text-gray-500">Total employés</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">
                  {employees.filter(e => e.role === 'doctor').length}
                </div>
                <div className="text-sm text-gray-500">Médecins</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-600" />
              <div>
                <div className="text-2xl font-bold">
                  {employees.filter(e => {
                    const hireDate = new Date(e.hireDate);
                    const oneMonthAgo = new Date();
                    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                    return hireDate > oneMonthAgo;
                  }).length}
                </div>
                <div className="text-sm text-gray-500">Nouveaux ce mois</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
