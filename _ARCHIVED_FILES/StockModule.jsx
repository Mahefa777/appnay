import { useState } from 'react';
import { 
  Package, 
  AlertTriangle, 
  Plus, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight,
  History,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover.jsx';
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
import { useInventory, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { toast } from 'sonner';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('fr-FR');
}

function StockActionPopover({ type, onConfirm }) {
  const [amount, setAmount] = useState(1);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          {type === 'in' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48">
        <div className="space-y-2">
          <label className="text-sm font-medium">{type === 'in' ? 'Ajouter au stock' : 'Retirer du stock'}</label>
          <div className="flex gap-2">
            <Input type="number" min="1" value={amount} onChange={(e) => setAmount(parseInt(e.target.value) || 1)} />
            <Button onClick={() => { onConfirm(amount); setAmount(1); }}>OK</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function StockModule() {
  const { data: inventory, loading, error, execute: refreshInventory } = useInventory();
  const { execute: createInventoryItem } = useApi(apiService.inventory.create);
  const { execute: updateInventoryItem } = useApi(apiService.inventory.update);
  const { execute: deleteInventoryItem } = useApi(apiService.inventory.delete);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Médicament',
    therapeuticCategory: '',
    expiryDate: '',
    quantity: 0,
    minThreshold: 10,
    price: 0
  });

  const handleStockAction = async (id, name, amount, type) => {
    try {
      const updateData = {
        quantity: type === 'in' 
          ? inventory.data.find(item => item.id === id).quantity + amount
          : inventory.data.find(item => item.id === id).quantity - amount
      };
      
      await updateInventoryItem(id, updateData);
      setHistory(prev => [{
        id: Math.random().toString(36).substr(2, 9),
        name,
        type,
        amount: Math.abs(amount),
        date: new Date().toLocaleString()
      }, ...prev]);
      toast.success(`Stock ${type === 'in' ? 'augmenté' : 'diminué'} pour ${name}`);
      refreshInventory();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du stock');
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || formData.quantity < 0) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    
    try {
      await createInventoryItem(formData);
      toast.success('Article ajouté au stock avec succès');
      refreshInventory();
      setIsAddDialogOpen(false);
      setFormData({
        name: '',
        category: 'Médicament',
        therapeuticCategory: '',
        expiryDate: '',
        quantity: 0,
        minThreshold: 10,
        price: 0
      });
    } catch (error) {
      toast.error('Erreur lors de l\'ajout au stock');
    }
  };

  const [inventoryFilter, setInventoryFilter] = useState('all');

  const filteredInventory = inventory?.data?.filter(item => {
    if (inventoryFilter === 'alert') return item.quantity <= item.min_threshold;
    if (inventoryFilter === 'expiry') {
      const expiryDate = new Date(item.expiry_date);
      const threeMonthsFromNow = new Date();
      threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
      return expiryDate <= threeMonthsFromNow;
    }
    return true;
  });

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement de l'inventaire...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement de l'inventaire: {error}</p>
          <Button onClick={refreshInventory} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Stocks & Pharmacie</h1>
          <p className="text-gray-500">Suivi des médicaments, consommables et alertes de péremption.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowHistory(true)}><History className="mr-2 h-4 w-4" /> Historique</Button>
          <ExportButton 
            data={inventory.map(item => ({
              Produit: item.name,
              Catégorie: item.category,
              Quantité: item.quantity,
              Seuil: item.minThreshold,
              Prix: item.price,
              Péremption: item.expiryDate
            }))}
            fileName={`Inventaire_${new Date().toISOString().split('T')[0]}`}
            title="Inventaire Pharmacie - Centre Médical Salama"
            variant="outline"
          />
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-teal-600 hover:bg-teal-700">
                  <Plus className="mr-2 h-4 w-4" /> Ajouter Produit
                </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter un nouveau produit</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom du produit</label>
                  <Input 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="Ex: Paracétamol" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Catégorie</label>
                    <Input 
                      value={formData.category}
                      onChange={e => setFormData({...formData, category: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Classe Thérapeutique</label>
                    <Input 
                      value={formData.therapeuticCategory}
                      onChange={e => setFormData({...formData, therapeuticCategory: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Quantité initiale</label>
                    <Input 
                      type="number" 
                      value={formData.quantity}
                      onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Prix Unitaire (MGA)</label>
                    <Input 
                      type="number" 
                      value={formData.price}
                      onChange={e => setFormData({...formData, price: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date de péremption</label>
                  <Input 
                    type="date" 
                    value={formData.expiryDate}
                    onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Ajouter</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <button 
          onClick={() => setInventoryFilter('all')}
          className={`p-6 rounded-xl border shadow-sm flex items-center gap-4 transition-all text-left w-full ${inventoryFilter === 'all' ? 'ring-2 ring-teal-500 bg-teal-50/30' : 'bg-white hover:bg-gray-50'}`}
        >
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Articles</p>
            <p className="text-2xl font-bold">{inventory.length}</p>
          </div>
        </button>
        <button 
          onClick={() => setInventoryFilter('alert')}
          className={`p-6 rounded-xl border shadow-sm flex items-center gap-4 transition-all text-left w-full ${inventoryFilter === 'alert' ? 'ring-2 ring-red-500 bg-red-50/30' : 'bg-white hover:bg-gray-50'}`}
        >
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Alertes Rupture</p>
            <p className="text-2xl font-bold">{inventory.filter(i => i.quantity <= i.minThreshold).length}</p>
          </div>
        </button>
        <button 
          onClick={() => setInventoryFilter('expiry')}
          className={`p-6 rounded-xl border shadow-sm flex items-center gap-4 transition-all text-left w-full ${inventoryFilter === 'expiry' ? 'ring-2 ring-orange-500 bg-orange-50/30' : 'bg-white hover:bg-gray-50'}`}
        >
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Péremption Proche</p>
            <p className="text-2xl font-bold">
              {inventory.filter(item => {
                const expiryDate = new Date(item.expiryDate);
                const threeMonthsFromNow = new Date();
                threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
                return expiryDate <= threeMonthsFromNow;
              }).length}
            </p>
          </div>
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Rechercher un médicament, une catégorie..." className="pl-10" />
        </div>
        {inventoryFilter !== 'all' && (
          <Button variant="ghost" onClick={() => setInventoryFilter('all')} className="text-teal-600">
            Effacer les filtres
          </Button>
        )}
        <Button variant="outline">Filtres</Button>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produit</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Quantité</TableHead>
              <TableHead>Seuil Min</TableHead>
              <TableHead>Prix (MGA)</TableHead>
              <TableHead>Péremption</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInventory.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>
                  <div className="text-sm">{item.category}</div>
                  <div className="text-xs text-gray-500">{item.therapeuticCategory}</div>
                </TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>{item.minThreshold}</TableCell>
                <TableCell>{item.price.toLocaleString()}</TableCell>
                <TableCell className={new Date(item.expiryDate) < new Date() ? 'text-red-600 font-medium' : ''}>
                  {item.expiryDate ? formatDate(item.expiryDate) : '-'}
                </TableCell>
                <TableCell>
                  {item.quantity <= item.minThreshold ? (
                    <Badge variant="destructive">Alerte Stock</Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-green-50 text-green-700">En Stock</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <StockActionPopover 
                      type="in" 
                      onConfirm={(amount) => handleStockAction(item.id, item.name, amount, 'in')} 
                    />
                    <StockActionPopover 
                      type="out" 
                      onConfirm={(amount) => handleStockAction(item.id, item.name, -amount, 'out')} 
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={showHistory} onOpenChange={setShowHistory}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Historique des mouvements de stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[400px] overflow-y-auto">
            {history.length > 0 ? (
              history.map((h) => (
                <div key={h.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border text-sm">
                  <div className="flex-1">
                    <p className="font-medium">{h.name}</p>
                    <p className="text-xs text-gray-500">{h.date}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${h.type === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                    {h.type === 'in' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    <span className="font-bold">{h.amount}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">Aucun mouvement de stock.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
