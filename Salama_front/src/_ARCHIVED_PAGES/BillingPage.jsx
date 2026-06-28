import { useState } from 'react';
import { CreditCard, Plus, FileText, Download, Search, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { toast } from 'sonner';

export default function BillingPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    patientId: '',
    items: [],
    subtotal: 0,
    tax: 0,
    total: 0,
    status: 'impayée',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: ''
  });

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.number?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && invoice.status === filterStatus;
  });

  const handleSave = () => {
    if (!formData.patientId || formData.items.length === 0) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    const patient = patients.find(p => p.id === formData.patientId);
    
    const invoiceData = {
      id: `FAC-2024-${String(invoices.length + 1).padStart(3, '0')}`,
      patientId: formData.patientId,
      patientName: patient?.name || 'Inconnu',
      number: `FAC-2024-${String(invoices.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      dueDate: formData.dueDate,
      items: formData.items,
      subtotal: formData.subtotal,
      tax: formData.tax,
      total: formData.total,
      status: formData.status,
      notes: formData.notes
    };

    addInvoice(invoiceData);
    toast.success('Facture créée avec succès');
    resetForm();
    setIsDialogOpen(false);
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
      status: 'impayée',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: ''
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { 
        description: '', 
        quantity: 1, 
        unitPrice: 0, 
        total: 0 
      }]
    });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    
    // Recalculate item total
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
    }
    
    // Recalculate totals
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.2; // 20% tax
    const total = subtotal + tax;
    
    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      tax,
      total
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.2;
    const total = subtotal + tax;
    
    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      tax,
      total
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'payée':
        return <Badge className="bg-green-100 text-green-800">Payée</Badge>;
      case 'impayée':
        return <Badge className="bg-red-100 text-red-800">Impayée</Badge>;
      case 'partiellement_payée':
        return <Badge className="bg-yellow-100 text-yellow-800">Partiellement payée</Badge>;
      case 'annulée':
        return <Badge className="bg-gray-100 text-gray-800">Annulée</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const handleStatusChange = (invoiceId, newStatus) => {
    updateInvoiceStatus(invoiceId, newStatus);
    toast.success('Statut de la facture mis à jour');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facturation</h1>
          <p className="text-gray-500">Gestion des factures et paiements.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={filteredInvoices.map(inv => ({
              'Numéro': inv.number,
              'Patient': inv.patientName,
              'Date': inv.date,
              'Échéance': inv.dueDate,
              'Montant': `${inv.total.toLocaleString()} MGA`,
              'Statut': inv.status
            }))}
            fileName={`Factures_${new Date().toISOString().split('T')[0]}`}
            title="Factures - Centre Médical Salama"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" /> Nouvelle Facture
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nouvelle Facture</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} className="border rounded p-2">
                    <option value="">Sélectionner un patient</option>
                    {patients?.map(patient => (
                      <option key={patient.id} value={patient.id}>{patient.name}</option>
                    ))}
                  </select>
                  <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} />
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium">Articles</h3>
                    <Button size="sm" variant="outline" onClick={addItem}>+ Ajouter</Button>
                  </div>
                  
                  {formData.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-4 gap-2 mb-2">
                      <Input
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Quantité"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      />
                      <Input
                        type="number"
                        placeholder="Prix unitaire"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      />
                      <div className="flex gap-2">
                        <Input
                          value={item.total}
                          readOnly
                          className="bg-gray-50"
                        />
                        <Button size="sm" variant="destructive" onClick={() => removeItem(index)}>
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Notes</label>
                    <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Sous-total:</span>
                      <span>{formData.subtotal.toLocaleString()} MGA</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TVA (20%):</span>
                      <span>{formData.tax.toLocaleString()} MGA</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span>{formData.total.toLocaleString()} MGA</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Créer</Button>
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
              placeholder="Rechercher une facture..."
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
            <option value="payée">Payées</option>
            <option value="impayée">Impayées</option>
            <option value="partiellement_payée">Partiellement payées</option>
            <option value="annulée">Annulées</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredInvoices.length} facture{filteredInvoices.length > 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid gap-4">
        {filteredInvoices.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <CreditCard className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune facture trouvée</p>
            </CardContent>
          </Card>
        ) : (
          filteredInvoices.map((invoice) => (
            <Card key={invoice.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    <FileText className="h-6 w-6 text-teal-600" />
                    <div>
                      <CardTitle className="text-lg">{invoice.number}</CardTitle>
                      <div className="flex gap-4 text-sm text-gray-500 mt-1">
                        <span>{invoice.patientName}</span>
                        <span>{invoice.date}</span>
                        <span>Échéance: {invoice.dueDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(invoice.status)}
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-600">
                      {invoice.items.length} article{invoice.items.length > 1 ? 's' : ''}
                    </div>
                    {invoice.notes && (
                      <div className="text-sm text-gray-500 mt-1">Note: {invoice.notes}</div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{invoice.total.toLocaleString()} MGA</div>
                    {invoice.status === 'impayée' && (
                      <div className="flex gap-2 mt-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleStatusChange(invoice.id, 'payée')}
                        >
                          Marquer payée
                        </Button>
                      </div>
                    )}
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
