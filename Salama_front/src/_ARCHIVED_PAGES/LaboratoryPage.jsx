import { useState } from 'react';
import { Microscope, Plus, Search, Filter, Download, FileText } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { toast } from 'sonner';

export default function LaboratoryPage() {
  const { user } = useAuth();
  const [labTests, setLabTests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    testType: '',
    testDate: new Date().toISOString().split('T')[0],
    sampleDate: new Date().toISOString().split('T')[0],
    resultDate: '',
    status: 'en_cours',
    results: '',
    notes: '',
    urgency: 'normal'
  });

  const testTypes = [
    'Hémogramme complet',
    'Bilan hépatique',
    'Bilan rénal',
    'Glycémie',
    'Cholestérol',
    'Triglycérides',
    'Culture bactérienne',
    'Test COVID-19',
    'Test de grossesse',
    'Analyse d\'urine',
    'Radiographie',
    'Échographie',
    'IRM',
    'Scanner'
  ];

  const filteredTests = labTests.filter(test => {
    const matchesSearch = test.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.testType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.doctorName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && test.status === filterStatus;
  });

  const handleSave = () => {
    if (!formData.patientId || !formData.testType) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    const patient = patients.find(p => p.id === formData.patientId);
    const doctor = doctors.find(d => d.id === formData.doctorId);

    const testData = {
      id: `LAB${String(labTests.length + 1).padStart(3, '0')}`,
      patientId: formData.patientId,
      doctorId: formData.doctorId,
      patientName: patient?.name || 'Inconnu',
      doctorName: doctor?.name || 'Inconnu',
      testType: formData.testType,
      testDate: formData.testDate,
      sampleDate: formData.sampleDate,
      resultDate: formData.resultDate,
      status: formData.status,
      results: formData.results,
      notes: formData.notes,
      urgency: formData.urgency
    };

    setLabTests(prev => [...prev, testData]);
    toast.success('Test de laboratoire enregistré avec succès');
    resetForm();
    setIsDialogOpen(false);
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      testType: '',
      testDate: new Date().toISOString().split('T')[0],
      sampleDate: new Date().toISOString().split('T')[0],
      resultDate: '',
      status: 'en_cours',
      results: '',
      notes: '',
      urgency: 'normal'
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'en_cours':
        return <Badge className="bg-yellow-100 text-yellow-800">En cours</Badge>;
      case 'terminé':
        return <Badge className="bg-green-100 text-green-800">Terminé</Badge>;
      case 'annulé':
        return <Badge className="bg-red-100 text-red-800">Annulé</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const getUrgencyBadge = (urgency) => {
    switch (urgency) {
      case 'urgent':
        return <Badge className="bg-red-100 text-red-800">Urgent</Badge>;
      case 'prioritaire':
        return <Badge className="bg-orange-100 text-orange-800">Prioritaire</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Normal</Badge>;
    }
  };

  const getDaysToResult = (resultDate) => {
    if (!resultDate) return null;
    const today = new Date();
    const result = new Date(resultDate);
    const diffTime = result - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Laboratoire</h1>
          <p className="text-gray-500">Gestion des tests de laboratoire et résultats.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={filteredTests.map(test => ({
              Patient: test.patientName,
              'Type de test': test.testType,
              'Date du test': test.testDate,
              'Date de résultat': test.resultDate || 'En attente',
              Statut: test.status,
              Urgence: test.urgency
            }))}
            fileName={`Laboratoire_${new Date().toISOString().split('T')[0]}`}
            title="Tests de Laboratoire - Centre Médical Salama"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" /> Nouveau Test
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Nouveau Test de Laboratoire</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} className="border rounded p-2">
                    <option value="">Patient</option>
                    {patients?.map(patient => (
                      <option key={patient.id} value={patient.id}>{patient.name}</option>
                    ))}
                  </select>
                  <select value={formData.doctorId} onChange={(e) => setFormData({...formData, doctorId: e.target.value})} className="border rounded p-2">
                    <option value="">Médecin</option>
                    {doctors?.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Type de test *</label>
                  <select value={formData.testType} onChange={(e) => setFormData({...formData, testType: e.target.value})} className="w-full border rounded p-2">
                    <option value="">Sélectionner un test</option>
                    {testTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium">Date du test</label>
                    <Input type="date" value={formData.testDate} onChange={(e) => setFormData({...formData, testDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Date prélèvement</label>
                    <Input type="date" value={formData.sampleDate} onChange={(e) => setFormData({...formData, sampleDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Date résultat</label>
                    <Input type="date" value={formData.resultDate} onChange={(e) => setFormData({...formData, resultDate: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Statut</label>
                    <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full border rounded p-2">
                      <option value="en_cours">En cours</option>
                      <option value="terminé">Terminé</option>
                      <option value="annulé">Annulé</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Urgence</label>
                    <select value={formData.urgency} onChange={(e) => setFormData({...formData, urgency: e.target.value})} className="w-full border rounded p-2">
                      <option value="normal">Normal</option>
                      <option value="prioritaire">Prioritaire</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Résultats</label>
                  <textarea className="w-full p-2 border rounded-lg text-sm" rows="3" value={formData.results} onChange={(e) => setFormData({...formData, results: e.target.value})} placeholder="Résultats du test..." />
                </div>

                <div>
                  <label className="text-sm font-medium">Notes</label>
                  <textarea className="w-full p-2 border rounded-lg text-sm" rows="2" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Notes additionnelles..." />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                  <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>Enregistrer</Button>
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
              placeholder="Rechercher un test..."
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
            <option value="en_cours">En cours</option>
            <option value="terminé">Terminé</option>
            <option value="annulé">Annulé</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          {filteredTests.length} test{filteredTests.length > 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid gap-4">
        {filteredTests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              <Microscope className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucun test de laboratoire trouvé</p>
            </CardContent>
          </Card>
        ) : (
          filteredTests.map((test) => (
            <Card key={test.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    <Microscope className="h-6 w-6 text-teal-600" />
                    <div>
                      <CardTitle className="text-lg">{test.testType}</CardTitle>
                      <div className="flex gap-4 text-sm text-gray-500 mt-1">
                        <span>{test.patientName}</span>
                        <span>Dr. {test.doctorName}</span>
                        <span>{test.testDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getUrgencyBadge(test.urgency)}
                    {getStatusBadge(test.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Date prélèvement</div>
                    <div className="text-sm font-medium">{test.sampleDate}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Date résultat</div>
                    <div className="text-sm font-medium">
                      {test.resultDate || 'En attente'}
                    </div>
                    {test.resultDate && (
                      <div className={`text-xs font-semibold mt-1 ${
                        getDaysToResult(test.resultDate) < 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {getDaysToResult(test.resultDate) < 0 
                          ? `${Math.abs(getDaysToResult(test.resultDate))}j en retard`
                          : `${getDaysToResult(test.resultDate)}j`
                        }
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Statut</div>
                    <div className="text-sm font-medium">{getStatusBadge(test.status)}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600">Actions</div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm">
                        <FileText className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>

                {test.results && (
                  <div className="p-3 bg-blue-50 text-sm text-gray-700 rounded">
                    📊 {test.results}
                  </div>
                )}

                {test.notes && (
                  <div className="p-3 bg-gray-50 text-sm text-gray-600 rounded mt-2">
                    📝 {test.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
