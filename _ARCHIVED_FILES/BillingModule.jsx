import { useState } from 'react';
import { 
  CreditCard, 
  Download, 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown,
  Clock,
  CheckCircle2,
  AlertCircle,
  Printer,
  MoreVertical,
  FileText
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
import { useApp } from '../context/AppContext.jsx';
import { useInvoices, usePatients, useApi } from '../hooks/useApi.js';
import { apiService } from '../services/api.js';
import { ExportButton } from './ExportButton.jsx';
import { toast } from 'sonner';

export function BillingModule() {
  const { updateInvoiceStatus } = useApp();
  const { data: invoices, loading, error, execute: refreshInvoices } = useInvoices();
  const { data: patients } = usePatients();
  const { execute: createInvoice } = useApi(apiService.invoices.create);
  const { execute: updateInvoice } = useApi(apiService.invoices.update);
  const { execute: deleteInvoice } = useApi(apiService.invoices.delete);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    status: 'pending',
    paymentMethod: 'cash'
  });

  const getPatientName = (id) => {
    const p = patients?.data?.find(p => p.id === id);
    return p ? p.name : 'Inconnu';
  };

  const handlePay = async (id) => {
    try {
      await updateInvoice(id, { status: 'paid' });
      toast.success('Facture marquée comme payée');
      refreshInvoices();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour de la facture');
    }
  };

  const handlePrint = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoicePreview(true);
    toast.info(`Génération de l'aperçu pour la facture ${invoice.invoice_number}...`);
  };

  const handleSubmit = async () => {
    if (!formData.patientId || formData.amount <= 0) {
      toast.error('Veuillez sélectionner un patient et un montant valide');
      return;
    }
    try {
      await createInvoice({
        patient_id: formData.patientId,
        invoice_date: formData.date,
        due_date: formData.date,
        total_amount: formData.amount,
        paid_amount: 0,
        status: 'draft',
        items: []
      });
      setIsAddDialogOpen(false);
      toast.success('Facture générée');
      refreshInvoices();
      setFormData({
        patientId: '',
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        status: 'pending',
        paymentMethod: 'cash'
      });
    } catch (error) {
      toast.error('Erreur lors de la génération de la facture');
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Chargement des factures...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500">Erreur lors du chargement des factures: {error}</p>
          <Button onClick={refreshInvoices} className="mt-2">Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facturation & Finances</h1>
          <p className="text-gray-500">Gérez les paiements, factures et rapports financiers.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Facture
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Générer une facture</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Patient</label>
                <select 
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={formData.patientId}
                  onChange={e => setFormData({...formData, patientId: e.target.value})}
                >
                  <option value="">Sélectionner un patient</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Montant (MGA)</label>
                <Input 
                  type="number" 
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: parseInt(e.target.value) || 0})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Méthode de paiement</label>
                  <select 
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    value={formData.paymentMethod}
                    onChange={e => setFormData({...formData, paymentMethod: e.target.value})}
                  >
                    <option value="cash">Espèces</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="card">Carte Bancaire</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Statut</label>
                  <select 
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="pending">En attente</option>
                    <option value="paid">Payé</option>
                  </select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>Générer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="p-6 bg-white rounded-xl border shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <TrendingUp className="h-5 w-5" />
            </div>
            <Badge className="bg-green-100 text-green-700">+12%</Badge>
          </div>
          <p className="text-sm text-gray-500">Revenus du mois</p>
          <p className="text-2xl font-bold">4,500,000 MGA</p>
        </div>
        <div className="p-6 bg-white rounded-xl border shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="text-sm text-gray-500">En attente de paiement</p>
          <p className="text-2xl font-bold">850,000 MGA</p>
        </div>
        <div className="p-6 bg-white rounded-xl border shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <p className="text-sm text-gray-500">Dépenses du mois</p>
          <p className="text-2xl font-bold">1,200,000 MGA</p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Rechercher une facture, un patient..." className="pl-10" />
        </div>
        <ExportButton 
          data={invoices?.data?.map(inv => ({
            'N° Facture': inv.invoice_number,
            'Patient': getPatientName(inv.patient_id),
            'Date': inv.invoice_date,
            'Montant': inv.total_amount,
            'Statut': inv.status
          })) || []}
          fileName={`Factures_${new Date().toISOString().split('T')[0]}`}
          title="Journal de Facturation - Centre Médical Salama"
          variant="outline"
        />
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Facture</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Montant (MGA)</TableHead>
              <TableHead>Méthode</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices?.data?.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-xs font-medium">{invoice.invoice_number}</TableCell>
                <TableCell className="font-medium">{getPatientName(invoice.patient_id)}</TableCell>
                <TableCell>{new Date(invoice.invoice_date).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell className="font-bold">{invoice.total_amount.toLocaleString()}</TableCell>
                <TableCell className="capitalize">-</TableCell>
                <TableCell>
                  <Badge className={
                    invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 
                    invoice.status === 'sent' ? 'bg-blue-100 text-blue-700' : 
                    invoice.status === 'draft' ? 'bg-gray-100 text-gray-700' : 'bg-orange-100 text-orange-700'
                  }>
                    {invoice.status === 'paid' ? <CheckCircle2 className="mr-1 h-3 w-3" /> : <AlertCircle className="mr-1 h-3 w-3" />}
                    {invoice.status === 'paid' ? 'Payé' : 
                     invoice.status === 'sent' ? 'Envoyée' : 
                     invoice.status === 'draft' ? 'Brouillon' : 'En attente'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {invoice.status !== 'paid' && (
                      <Button variant="outline" size="sm" onClick={() => handlePay(invoice.id)}>Payer</Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => handlePrint(invoice)} title="Aperçu / Imprimer">
                      <Printer className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )) || []}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
