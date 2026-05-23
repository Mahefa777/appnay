import { useState } from 'react';
import { Package, AlertTriangle, Plus, Search, ArrowUpRight, ArrowDownRight, History, Check } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { toast } from 'sonner';

export default function StockPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'Médicament',
    therapeuticCategory: '',
    expiryDate: '',
    quantity: 0,
    minThreshold: 10,
    price: 0
  });

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    
    let matchesStatus = true;
    if (filterStatus === 'alert') matchesStatus = item.quantity <= item.minThreshold;
    if (filterStatus === 'expiry') {
      const expiryDate = new Date(item.expiryDate);
      const threeMonthsFromNow = new Date();
      threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
      matchesStatus = expiryDate <= threeMonthsFromNow;
    }
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleSave = () => {
    if (!formData.name || formData.quantity < 0) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    
    addInventoryItem(formData);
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
    toast.success('Article ajouté au stock avec succès');
  };

  const handleStockAction = (id, name, amount, type) => {
    updateInventoryQuantity(id, type === 'in' ? amount : -amount);
    toast.success(`Stock ${type === 'in' ? 'augmenté' : 'diminué'} pour ${name}`);
  };

  const getStatusBadge = (item) => {
    const isLowStock = item.quantity <= item.minThreshold;
    const isExpiringSoon = item.expiryDate && new Date(item.expiryDate) <= new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    
    if (isLowStock && isExpiringSoon) {
      return <Badge className="bg-red-100 text-red-800">Alerte + Péremption</Badge>;
    }
    if (isLowStock) {
      return <Badge className="bg-orange-100 text-orange-800">Stock faible</Badge>;
    }
    if (isExpiringSoon) {
      return <Badge className="bg-yellow-100 text-yellow-800">Péremption proche</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800">Normal</Badge>;
  };

  const getCategoryIcon = (category) => {
    return <Package className="h-4 w-4" />;
  };

  const categories = ['Médicament', 'Consommable', 'Équipement', 'Vaccin', 'Autre'];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pharmacie & Stocks</h1>
          <p className="text-gray-500">Gestion des médicaments, consommables et alertes de péremption.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={filteredInventory.map(item => ({
              Nom: item.name,
              Catégorie: item.category,
              'Sous-catégorie': item.therapeuticCategory || 'N/A',
              Quantité: item.quantity,
              'Seuil minimum': item.minThreshold,
              'Prix unitaire': `${item.price} MGA`,
              'Date d\'expiration': item.expiryDate || 'N/A'
            }))}
            fileName={`Stock_${new Date().toISOString().split('T')[0]}`}
            title="Inventaire - Centre Médical Salama"
          />
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700">
                <Plus className="mr-2 h-4 w-4" /> Ajouter un article
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Ajouter un article au stock</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium">Nom de l'article *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Nom du médicament ou consommable"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Catégorie *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sous-catégorie</label>
                    <Input
                      value={formData.therapeuticCategory}
                      onChange={(e) => setFormData({...formData, therapeuticCategory: e.target.value})}
                      placeholder="Ex: Antibiotique, Antalgique..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Quantité *</label>
                    <Input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Seil minimum *</label>
                    <Input
                      type="number"
                      value={formData.minThreshold}
                      onChange={(e) => setFormData({...formData, minThreshold: parseInt(e.target.value) || 0})}
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Date d'expiration</label>
                    <Input
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Prix unitaire (MGA)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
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
              placeholder="Rechercher un article..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border rounded p-2"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded p-2"
          >
            <option value="all">Tous les statuts</option>
            <option value="alert">Alertes de stock</option>
            <option value="expiry">Péremption proche</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredInventory.length} article{filteredInventory.length > 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid gap-4">
        {filteredInventory.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucun article trouvé</p>
            </CardContent>
          </Card>
        ) : (
          filteredInventory.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    {getCategoryIcon(item.category)}
                    <div>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      <div className="flex gap-4 text-sm text-gray-500 mt-1">
                        <span>{item.category}</span>
                        {item.therapeuticCategory && <span>{item.therapeuticCategory}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(item)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Quantité</div>
                    <div className={`text-lg font-bold ${
                      item.quantity <= item.minThreshold ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {item.quantity}
                    </div>
                    <div className="text-xs text-gray-500">Seuil: {item.minThreshold}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Prix unitaire</div>
                    <div className="text-lg font-bold">{item.price.toLocaleString()} MGA</div>
                    <div className="text-xs text-gray-500">Total: {(item.quantity * item.price).toLocaleString()} MGA</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Date d'expiration</div>
                    <div className={`text-sm font-medium ${
                      item.expiryDate && new Date(item.expiryDate) <= new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) 
                        ? 'text-orange-600' 
                        : 'text-gray-700'
                    }`}>
                      {item.expiryDate || 'N/A'}
                    </div>
                    {item.expiryDate && (
                      <div className="text-xs text-gray-500">
                        {Math.ceil((new Date(item.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))} jours restants
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600 mb-2">Actions stock</div>
                    <div className="flex gap-1">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleStockAction(item.id, item.name, 1, 'in')}
                      >
                        <ArrowUpRight className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleStockAction(item.id, item.name, 1, 'out')}
                      >
                        <ArrowDownRight className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
