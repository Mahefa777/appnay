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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { useApp } from '../context/AppContext.jsx';
import { ExportButton } from './ExportButton';
import { toast } from 'sonner';

export function StockModule() {
  const { inventory, addInventoryItem, updateInventoryQuantity, inventoryFilter, setInventoryFilter } = useApp();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [history, setHistory] = useState<{id: string, name: string, type: 'in' | 'out', amount: number, date: string}[]>([]);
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

  const handleStockAction = (id: string, name: string, amount: number, type: 'in' | 'out') => {
    updateInventoryQuantity(id, amount);
    setHistory(prev => [{
      id: Math.random().toString(36).substr(2, 9),
      name,
      type,
      amount: Math.abs(amount),
      date: new Date().toLocaleString()
    }, ...prev]);
    toast.success(`Stock ${type === 'in' ? 'augmenté' : 'diminué'} pour ${name}`);
  };

  const handleSubmit = () => {
    if (!formData.name || formData.quantity < 0) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    addInventoryItem(formData);
    setIsAddDialogOpen(false);
    toast.success('Produit ajouté au stock');
  };

  const filteredInventory = inventory.filter(item => {
    if (inventoryFilter === 'alert') return item.quantity <= item.minThreshold;
    if (inventoryFilter === 'expiry') {
      const expiryDate = new Date(item.expiryDate);
      const threeMonthsFromNow = new Date();
      threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
      return expiryDate <= threeMonthsFromNow;
    }
    return true;
  });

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
            <DialogTrigger render={<Button className="bg-teal-600 hover:bg-teal-700" />}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter Produit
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

      {/* History Dialog */}
      <Dialog open={showHistory} onOpenChange={setShowHistory}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Historique des mouvements de stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[400px] overflow-y-auto">
            {history.length > 0 ? (
              history.map((h) => (
                <div key={h.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${h.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {h.type === 'in' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{h.name}</p>
                      <p className="text-xs text-gray-500">{h.date}</p>
                    </div>
                  </div>
                  <p className={`font-bold ${h.type === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                    {h.type === 'in' ? '+' : '-'}{h.amount}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">Aucun mouvement enregistré.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowHistory(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StockActionPopover({ type, onConfirm }: { type: 'in' | 'out', onConfirm: (amount: number) => void }) {
  const [amount, setAmount] = useState(1);
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          title={type === 'in' ? "Entrée de stock" : "Sortie de stock"}
        >
          {type === 'in' ? (
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          ) : (
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-3" align="end">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500">
            Quantité à {type === 'in' ? 'ajouter' : 'retirer'}
          </p>
          <div className="flex gap-2">
            <Input 
              type="number" 
              min="1" 
              value={amount} 
              onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
              className="h-8"
              autoFocus
            />
            <Button 
              size="icon" 
              className="h-8 w-8 bg-teal-600 hover:bg-teal-700 shrink-0" 
              onClick={() => {
                if (amount > 0) {
                  onConfirm(amount);
                  setOpen(false);
                  setAmount(1);
                }
              }}
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
}
