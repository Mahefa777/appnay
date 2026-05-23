import { useState, useMemo, useCallback } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  User, 
  Stethoscope, 
  Search, 
  Filter, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import SimpleConsultationModal from '../components/SimpleConsultationModal.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useConsultationsDebug } from '../hooks/useConsultationsDebug.js';
import { formatCurrency, formatDate, formatTime } from '../lib/utils.js';

export default function ConsultationsPageOptimized() {
  const { user } = useAuth();
  
  // Hook de debug pour diagnostiquer les problèmes
  const {
    consultations,
    loading,
    error,
    debugInfo,
    fetchConsultations,
    refetch,
    isLoading,
    hasError,
    isEmpty
  } = useConsultationsDebug();

  // États locaux pour la modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [consultationToDelete, setConsultationToDelete] = useState(null);

  // Fonctions simplifiées pour le debug
  const handleAddConsultation = useCallback(() => {
    setEditingConsultation(null);
    setIsModalOpen(true);
  }, []);

  const handleModalSuccess = useCallback(() => {
    setIsModalOpen(false);
    setEditingConsultation(null);
    refetch();
  }, [refetch]);

  // Optimisation: useCallback pour les actions
  const handleAddConsultation = useCallback(() => {
    setEditingConsultation(null);
    setIsModalOpen(true);
  }, []);

  const handleEditConsultation = useCallback((consultation) => {
    setEditingConsultation(consultation);
    setIsModalOpen(true);
  }, []);

  const handleDeleteConsultation = useCallback((consultation) => {
    setConsultationToDelete(consultation);
    setDeleteConfirmOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (consultationToDelete) {
      try {
        await deleteConsultation(consultationToDelete.id);
        setDeleteConfirmOpen(false);
        setConsultationToDelete(null);
      } catch (error) {
        // L'erreur est déjà gérée dans le hook
      }
    }
  }, [consultationToDelete, deleteConsultation]);

  const handleModalSuccess = useCallback(() => {
    setIsModalOpen(false);
    setEditingConsultation(null);
    refetch(); // Recharger les données
  }, [refetch]);

  // Optimisation: useMemo pour les options de statut
  const statusOptions = useMemo(() => [
    { value: '', label: 'Tous les statuts' },
    { value: 'completed', label: 'Complétées' },
    { value: 'pending', label: 'En attente' },
    { value: 'cancelled', label: 'Annulées' }
  ], []);

  const paymentStatusOptions = useMemo(() => [
    { value: '', label: 'Tous les paiements' },
    { value: 'paye', label: 'Payées' },
    { value: 'pending', label: 'En attente' },
    { value: 'non_paye', label: 'Impayées' }
  ], []);

  // Optimisation: useCallback pour la recherche
  const handleSearch = useCallback((value) => {
    updateFilters({ search: value });
  }, [updateFilters]);

  // Optimisation: useMemo pour les couleurs de statut
  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const getPaymentStatusColor = useCallback((status) => {
    switch (status) {
      case 'paye': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'non_paye': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header optimisé */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Consultations</h1>
          <p className="text-gray-600 mt-1">Gestion des consultations médicales</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={refetch}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button
            onClick={handleAddConsultation}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Nouvelle consultation
          </Button>
        </div>
      </div>

      {/* Filtres optimisés */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par patient, motif..."
                  value={filters.search || ''}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select
              value={filters.statut || ''}
              onValueChange={(value) => updateFilters({ statut: value })}
            >
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.statut_paiement || ''}
              onValueChange={(value) => updateFilters({ statut_paiement: value })}
            >
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Paiement" />
              </SelectTrigger>
              <SelectContent>
                {paymentStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={resetFilters}
              className="w-full lg:w-auto"
            >
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tableau optimisé */}
      <Card>
        <CardContent className="p-0">
          {hasError ? (
            <div className="flex items-center justify-center p-8 text-red-500">
              <AlertCircle className="h-6 w-6 mr-2" />
              {error}
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center p-8 text-gray-500">
              <Calendar className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">Aucune consultation trouvée</p>
              <p className="text-sm mt-2">
                {filters.search || filters.statut || filters.statut_paiement 
                  ? 'Essayez de modifier vos filtres' 
                  : 'Commencez par ajouter une nouvelle consultation'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Heure</TableHead>
                      <TableHead>Motif</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Paiement</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {consultations.map((consultation) => (
                      <TableRow key={consultation.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                              <User className="h-4 w-4 text-teal-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {consultation.patient?.nom_complet || 'Patient inconnu'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {consultation.patient?.telephone || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {formatDate(consultation.date_consultation)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            {formatTime(consultation.heure_consultation)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate">
                            {consultation.motif || 'Non spécifié'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(consultation.statut)}>
                            {consultation.statut === 'completed' ? 'Complétée' : 
                             consultation.statut === 'pending' ? 'En attente' : 'Annulée'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getPaymentStatusColor(consultation.statut_paiement)}>
                            {consultation.statut_paiement === 'paye' ? 'Payée' : 
                             consultation.statut_paiement === 'pending' ? 'En attente' : 'Impayée'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-gray-400" />
                            {formatCurrency(consultation.montant || 0)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditConsultation(consultation)}
                              className="flex items-center gap-1"
                            >
                              <Edit className="h-3 w-3" />
                              Modifier
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteConsultation(consultation)}
                              className="flex items-center gap-1 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                              Supprimer
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination optimisée */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                  <div className="text-sm text-gray-700">
                    Affichage de {((pagination.page - 1) * pagination.limit) + 1} à{' '}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} sur{' '}
                    {pagination.total} consultations
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => changePage(pagination.page - 1)}
                      disabled={pagination.page <= 1 || isLoading}
                      className="flex items-center gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Précédent
                    </Button>
                    <span className="text-sm text-gray-700">
                      Page {pagination.page} sur {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => changePage(pagination.page + 1)}
                      disabled={pagination.page >= pagination.totalPages || isLoading}
                      className="flex items-center gap-1"
                    >
                      Suivant
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Modal simplifiée */}
      <SimpleConsultationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
        editingConsultation={editingConsultation}
      />

      {/* Modal de confirmation de suppression */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Confirmer la suppression</h3>
                <p className="text-gray-600 text-sm">
                  Voulez-vous vraiment supprimer cette consultation ?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmOpen(false)}
                disabled={isLoading}
              >
                Annuler
              </Button>
              <Button
                onClick={confirmDelete}
                disabled={isLoading}
                className="bg-red-600 hover:bg-red-700"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  'Supprimer'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
