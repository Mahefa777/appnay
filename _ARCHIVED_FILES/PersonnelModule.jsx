import { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  MoreVertical, 
  Mail, 
  Phone, 
  Calendar,
  Shield,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog.jsx';
import { useStaff, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { toast } from 'sonner';

export function PersonnelModule() {
  const { data: staff, loading, error, execute: refreshStaff } = useStaff();
  const { execute: createStaff } = useApi(apiService.staff.create);
  const { execute: updateStaff } = useApi(apiService.staff.update);
  const { execute: deleteStaff } = useApi(apiService.staff.delete);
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
    hire_date: new Date().toISOString().split('T')[0]
  });

  const filteredStaff = staff?.data?.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!formData.name || !formData.email) {
      toast.error('Veuillez remplir le nom et l\'email');
      return;
    }
    
    try {
      await createStaff(formData);
      refreshStaff();
      setIsAddDialogOpen(false);
      toast.success('Employé ajouté avec succès');
      setFormData({
        name: '',
        role: 'nurse',
        phone: '',
        email: '',
        schedule: 'Lun - Ven: 08h - 17h',
        specialization: '',
        department: '',
        hire_date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      toast.error('Erreur lors de l\'ajout de l\'employé');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteStaff(id);
      refreshStaff();
      toast.success('Employé supprimé avec succès');
    } catch (error) {
      toast.error('Erreur lors de la suppression de l\'employé');
    }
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

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement du personnel...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement du personnel: {error}</p>
          <Button onClick={refreshStaff} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion du Personnel</h1>
          <p className="text-gray-500">Gérez les membres de votre équipe et leurs accès.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <UserPlus className="mr-2 h-4 w-4" /> Ajouter un membre
            </Button>
          </DialogTrigger>
          <DialogContent>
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
                  <label className="text-sm font-medium">Téléphone</label>
                  <Input 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="+261 ..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input 
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="email@salama.mg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Horaires</label>
                <Input 
                  value={formData.schedule}
                  onChange={e => setFormData({...formData, schedule: e.target.value})}
                  placeholder="ex: Lun - Ven: 08h - 17h"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Enregistrer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input 
          placeholder="Rechercher un employé par nom ou rôle..." 
          className="pl-10"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Horaires</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell className="font-medium">{employee.name}</TableCell>
                <TableCell>{getRoleBadge(employee.role)}</TableCell>
                <TableCell>
                  <div className="flex flex-col text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {employee.email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {employee.phone}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-1 text-sm"><Clock className="w-3 h-3 text-gray-400" /> {employee.schedule}</span>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
