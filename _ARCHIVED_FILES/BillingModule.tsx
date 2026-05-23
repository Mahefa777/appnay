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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

export function BillingModule() {
  const { invoices, patients, addInvoice, updateInvoiceStatus } = useApp();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    status: 'pending' as 'paid' | 'pending' | 'overdue',
    paymentMethod: 'cash' as any
  });

  const getPatientName = (id: string) => {
    const p = patients.find(p => p.id === id);
    return p ? `${p.firstName} ${p.lastName}` : 'Inconnu';
  };

  const handlePay = (id: string) => {
    updateInvoiceStatus(id, 'paid');
    toast.success('Facture marquée comme payée');
  };

  const handlePrint = (invoice: any) => {
    setSelectedInvoice(invoice);
    setShowInvoicePreview(true);
    toast.info(`Génération de l'aperçu pour la facture ${invoice.id}...`);
  };

  const handleSubmit = () => {
    if (!formData.patientId || formData.amount <= 0) {
      toast.error('Veuillez sélectionner un patient et un montant valide');
      return;
    }
    addInvoice(formData);
    setIsAddDialogOpen(false);
    toast.success('Facture générée');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facturation & Finances</h1>
          <p className="text-gray-500">Gérez les paiements, factures et rapports financiers.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger render={<Button className="bg-teal-600 hover:bg-teal-700" />}>
            <Plus className="mr-2 h-4 w-4" /> Nouvelle Facture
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
                    onChange={e => setFormData({...formData, paymentMethod: e.target.value as any})}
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
                    onChange={e => setFormData({...formData, status: e.target.value as any})}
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
          data={invoices.map(inv => ({
            'N° Facture': inv.id,
            'Patient': getPatientName(inv.patientId),
            'Date': inv.date,
            'Montant': inv.amount,
            'Statut': inv.status
          }))}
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
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-xs font-medium">{invoice.id}</TableCell>
                <TableCell className="font-medium">{getPatientName(invoice.patientId)}</TableCell>
                <TableCell>{new Date(invoice.date).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell className="font-bold">{invoice.amount.toLocaleString()}</TableCell>
                <TableCell className="capitalize">{invoice.paymentMethod?.replace('_', ' ') || '-'}</TableCell>
                <TableCell>
                  <Badge className={
                    invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 
                    invoice.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                  }>
                    {invoice.status === 'paid' ? <CheckCircle2 className="mr-1 h-3 w-3" /> : <AlertCircle className="mr-1 h-3 w-3" />}
                    {invoice.status === 'paid' ? 'Payé' : invoice.status === 'pending' ? 'En attente' : 'Impayé'}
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
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Invoice Preview Dialog */}
      <Dialog open={showInvoicePreview} onOpenChange={setShowInvoicePreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Aperçu de la Facture {selectedInvoice?.id}</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="p-8 border rounded-lg bg-white space-y-8 font-sans">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-teal-800">SALAMA</h2>
                  <p className="text-sm text-gray-500">Centre Médical de Référence</p>
                  <p className="text-xs text-gray-400">Antananarivo, Madagascar</p>
                </div>
                <div className="text-right">
                  <h3 className="text-xl font-bold">FACTURE</h3>
                  <p className="text-sm font-mono">{selectedInvoice.id}</p>
                  <p className="text-sm text-gray-500">Date: {new Date(selectedInvoice.date).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 border-t">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Facturé à:</p>
                  <p className="font-bold">{getPatientName(selectedInvoice.patientId)}</p>
                  <p className="text-sm text-gray-500">Patient ID: {selectedInvoice.patientId}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Statut:</p>
                  <Badge className={selectedInvoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}>
                    {selectedInvoice.status === 'paid' ? 'PAYÉE' : 'EN ATTENTE'}
                  </Badge>
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-100">
                    <th className="text-left py-3">Description</th>
                    <th className="text-right py-3">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-50">
                    <td className="py-4">Consultation Médicale Générale</td>
                    <td className="text-right py-4">{selectedInvoice.amount.toLocaleString()} MGA</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td className="py-6 font-bold text-lg">TOTAL</td>
                    <td className="text-right py-6 font-bold text-lg text-teal-700">{selectedInvoice.amount.toLocaleString()} MGA</td>
                  </tr>
                </tfoot>
              </table>

              <div className="pt-8 border-t text-center">
                <p className="text-xs text-gray-400 italic">Merci de votre confiance. Ce document est une facture officielle.</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInvoicePreview(false)}>Fermer</Button>
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => toast.success('Impression lancée...')}>
              <Printer className="mr-2 h-4 w-4" /> Imprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
