import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Calendar,
  Clock
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import TraitementModal from '../components/TraitementModal.jsx';
import TraitementDetailModal from '../components/TraitementDetailModal.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';

export default function TraitementsPage() {
  const { transferData, clearTransfer } = usePatientTransfer();
  const transferHandled = useRef(false);
  // États
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [defaultValues, setDefaultValues] = useState(null);
  const [stats, setStats] = useState({ total: 0, ce_mois: 0, cette_semaine: 0 });

  // Charger les données
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dataRes, statsRes] = await Promise.all([
        apiService.getTraitements({ 
          search, 
          date_debut: dateDebut, 
          date_fin: dateFin, 
          page, 
          per_page: 15 
        }),
        apiService.getStatistiquesTraitements()
      ]);
      
      if (dataRes.success) {
        setData(dataRes.data.data || []);
        setTotal(dataRes.data.total || 0);
        setTotalPages(dataRes.data.last_page || 1);
      } else {
        setError('Erreur lors du chargement des données');
      }
      
      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Fetch data error:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [page, search, dateDebut, dateFin]);

  // Effets
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Détecter les données de transfert au montage
  useEffect(() => {
    if (
      !transferHandled.current &&
      (transferData?.statut === 'hospitalise' || transferData?.statut === 'traitement_continue')
    ) {
      transferHandled.current = true;
      setDefaultValues({
        nom:         transferData.patient?.nom         || '',
        prenom:      transferData.patient?.prenom      || '',
        age:         transferData.patient?.age         || '',
        adresse:     transferData.patient?.adresse     || '',
        profession:  transferData.patient?.profession  || '',
        telephone:   transferData.patient?.telephone   || '',
        ta:          transferData.signes_vitaux?.ta          || '',
        temperature: transferData.signes_vitaux?.temperature || '',
        spo2:        transferData.signes_vitaux?.spo2        || '',
        fc:          transferData.signes_vitaux?.fc          || '',
      });
      setEditingEntry(null);
      setIsModalOpen(true);
      clearTransfer();
    }
  }, [transferData]);

  // Gestion du modal
  const handleAddEntry = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleViewDetails = (entry) => {
    setViewingEntry(entry);
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    loadData();
  };

  // Suppression
  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce dossier de traitement ?')) return;
    
    try {
      const res = await apiService.deleteTraitement(id);
      if (res.success) {
        toast.success('Dossier supprimé');
        loadData();
      } else {
        toast.error('Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Formater la date
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  };

  // Réinitialiser la page quand les filtres changent
  useEffect(() => {
    setPage(1);
  }, [search, dateDebut, dateFin]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registre des Traitements</h1>
          <p className="text-gray-600 mt-1">
            Gestion des dossiers de traitement
          </p>
        </div>
        <Button onClick={handleAddEntry} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Nouveau Dossier
        </Button>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total dossiers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Ce mois</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.ce_mois}</p>
              <Calendar className="h-8 w-8 text-teal-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Cette semaine</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-gray-900">{stats.cette_semaine}</p>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Input
                placeholder="Rechercher par nom/prénom/téléphone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div>
              <Input
                type="date"
                placeholder="Date début"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div>
              <Input
                type="date"
                placeholder="Date fin"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Chargement...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600">{error}</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Aucun dossier de traitement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Prénom</TableHead>
                    <TableHead>Âge</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>TA</TableHead>
                    <TableHead>T°</TableHead>
                    <TableHead>SpO2</TableHead>
                    <TableHead>FC</TableHead>
                    <TableHead>Nb Médicaments</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((entry, index) => (
                    <TableRow key={entry.id}>
                      <TableCell>{((page - 1) * 15) + index + 1}</TableCell>
                      <TableCell className="font-medium">{entry.nom}</TableCell>
                      <TableCell>{entry.prenom}</TableCell>
                      <TableCell>{entry.age || '-'}</TableCell>
                      <TableCell>{entry.telephone || '-'}</TableCell>
                      <TableCell>{entry.ta || '-'}</TableCell>
                      <TableCell>{entry.temperature || '-'}</TableCell>
                      <TableCell>{entry.spo2 || '-'}</TableCell>
                      <TableCell>{entry.fc || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {entry.traitements?.length || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(entry.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(entry)}
                            className="flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditEntry(entry)}
                            className="flex items-center gap-1"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(entry.id)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Affichage de {((page - 1) * 15) + 1} à {Math.min(page * 15, total)} sur {total} dossiers
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm text-gray-600">
              Page {page} sur {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <TraitementModal
          isOpen={isModalOpen}
          editingEntry={editingEntry}
          defaultValues={defaultValues}
          onClose={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); }}
          onSuccess={() => { setIsModalOpen(false); setEditingEntry(null); setDefaultValues(null); loadData(); }}
        />
      )}

      {/* Modal de détail */}
      <TraitementDetailModal
        isOpen={!!viewingEntry}
        onClose={() => setViewingEntry(null)}
        entry={viewingEntry}
      />
    </div>
  );
}
