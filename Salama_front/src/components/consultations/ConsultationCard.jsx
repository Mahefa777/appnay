import { 
  Calendar, 
  Clock, 
  User, 
  Stethoscope, 
  FileText, 
  Edit, 
  Trash2, 
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign
} from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import { formatDate, formatTime, formatCurrency } from '../../lib/utils';

export default function ConsultationCard({ 
  consultation, 
  onView, 
  onEdit, 
  onDelete, 
  canEdit = false, 
  canDelete = false 
}) {
  // Obtenir le statut de la consultation
  const getStatutBadge = (statut) => {
    const badges = {
      'en_attente': { 
        color: 'bg-yellow-100 text-yellow-800', 
        icon: AlertCircle, 
        label: 'En attente' 
      },
      'en_cours': { 
        color: 'bg-blue-100 text-blue-800', 
        icon: Activity, 
        label: 'En cours' 
      },
      'terminee': { 
        color: 'bg-green-100 text-green-800', 
        icon: CheckCircle, 
        label: 'Terminée' 
      },
      'annulee': { 
        color: 'bg-red-100 text-red-800', 
        icon: XCircle, 
        label: 'Annulée' 
      }
    };
    return badges[statut] || badges.en_attente;
  };

  // Obtenir le type de consultation
  const getTypeLabel = (type) => {
    const types = {
      'generale': 'Générale',
      'specialisee': 'Spécialisée',
      'urgence': 'Urgence',
      'controle': 'Contrôle',
      'vaccination': 'Vaccination',
      'cpn': 'CPN'
    };
    return types[type] || type;
  };

  // Obtenir la couleur du type
  const getTypeColor = (type) => {
    const colors = {
      'generale': 'bg-gray-100 text-gray-800',
      'specialisee': 'bg-purple-100 text-purple-800',
      'urgence': 'bg-red-100 text-red-800',
      'controle': 'bg-blue-100 text-blue-800',
      'vaccination': 'bg-green-100 text-green-800',
      'cpn': 'bg-pink-100 text-pink-800'
    };
    return colors[type] || colors.generale;
  };

  const statutBadge = getStatutBadge(consultation.statut);
  const StatutIcon = statutBadge.icon;

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-gray-900">
                {consultation.patient?.nom_complet || 'Patient inconnu'}
              </h3>
              <div className={`px-2 py-1 text-xs rounded-full ${getTypeColor(consultation.type_consultation)}`}>
                {getTypeLabel(consultation.type_consultation)}
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatDate(consultation.date_consultation)}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatTime(consultation.heure_consultation)}
              </div>
            </div>
          </div>
          
          <div className={`flex items-center px-2 py-1 rounded-full text-xs ${statutBadge.color}`}>
            <StatutIcon className="h-3 w-3 mr-1" />
            {statutBadge.label}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Motif */}
          <div>
            <p className="text-sm font-medium text-gray-900 mb-1">Motif</p>
            <p className="text-sm text-gray-600 line-clamp-2">
              {consultation.motif}
            </p>
          </div>

          {/* Médecin */}
          {consultation.medecin && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Stethoscope className="h-4 w-4" />
              <span>Dr. {consultation.medecin.nom_complet}</span>
            </div>
          )}

          {/* Informations financières */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <DollarSign className="h-4 w-4" />
              <span className="font-medium">
                {consultation.montant ? formatCurrency(consultation.montant) : 'Non défini'}
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <span className={`px-2 py-1 text-xs rounded-full ${
                consultation.statut_paiement === 'paye' 
                  ? 'bg-green-100 text-green-800'
                  : consultation.statut_paiement === 'partiel'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {consultation.statut_paiement?.replace('_', ' ') || 'Non défini'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(consultation)}
              className="flex-1"
            >
              <FileText className="h-4 w-4 mr-1" />
              Détails
            </Button>
            
            {canEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(consultation)}
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            
            {canDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(consultation)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
