import React from 'react';
import { X, Calendar, Clock, User, FileText, Heart, Activity, DollarSign, AlertCircle, Phone, MapPin, Briefcase, Shield, Stethoscope } from 'lucide-react';

const RegistrePfDetailsModal = ({ isOpen, onClose, registre }) => {
  if (!isOpen || !registre) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const getRdvStatusBadge = (status) => {
    const statusConfig = {
      'en_retard': { bg: 'bg-red-100', text: 'text-red-800', label: 'En retard' },
      'aujourdhui': { bg: 'bg-orange-100', text: 'text-orange-800', label: "Aujourd'hui" },
      'bientot': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Bientôt' },
      'a_venir': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'À venir' },
      'non_planifie': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Non planifié' }
    };
    
    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Détails du Registre PF</h2>
            <p className="text-sm text-gray-500 mt-1">
              Entrée du {formatDate(registre.date_registre)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Informations Patient */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Informations Patient
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Nom et Prénom</label>
                <p className="text-gray-900 font-medium">{registre.nom_et_prenom || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Âge</label>
                <p className="text-gray-900">{registre.age ? `${registre.age} ans` : 'Non spécifié'}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">ADD / Téléphone / Profession</label>
                <p className="text-gray-900 flex items-center gap-2">
                  {registre.add_tel_prof ? (
                    <>
                      {/* <Phone className="h-4 w-4 text-gray-400" />
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      <MapPin className="h-4 w-4 text-gray-400" /> */}
                      {registre.add_tel_prof}
                    </>
                  ) : 'Non spécifié'}
                </p>
              </div>
            </div>
          </div>

          {/* Informations Médicales
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-red-600" />
              Informations Médicales
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Parité</label>
                <p className="text-gray-900">{registre.parite || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Grossesse</label>
                <p className="text-gray-900">{registre.grossesse || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Dernier Accouchement</label>
                <p className="text-gray-900">{registre.dernier_accouchement ? formatDate(registre.dernier_accouchement) : 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Allaitement</label>
                <p className="text-gray-900">{registre.allaitement || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Dernières Règles</label>
                <p className="text-gray-900">{registre.dernieres_regles ? formatDate(registre.dernieres_regles) : 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Méthode PF</label>
                <p className="text-gray-900">{registre.methode_pf || 'Non spécifié'}</p>
              </div>
            </div>
          </div> */}

          {/* Produit/DDR */}
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              Produit / DDR
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Produit ou DDR</label>
                <p className="text-gray-900">{registre.produit_ddr || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Observations</label>
                <p className="text-gray-900 whitespace-pre-wrap">{registre.ddr_pourcent || 'Non spécifié'}</p>
              </div>
            </div>
          </div>

          {/* Rendez-vous */}
          <div className="bg-purple-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              Rendez-vous
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Date du RDV</label>
                <p className="text-gray-900 flex items-center gap-2">
                  {registre.rdv ? (
                    <>
                      <Calendar className="h-4 w-4 text-gray-400" />
                      {formatDate(registre.rdv)}
                    </>
                  ) : 'Non planifié'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Statut du RDV</label>
                <p className="text-gray-900">
                  {registre.rdv_status ? getRdvStatusBadge(registre.rdv_status) : 'Non défini'}
                </p>
              </div>
            </div>
          </div>

          {/* Informations Administratives */}
          <div className="bg-yellow-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-yellow-600" />
              Informations Administratives
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">ID de l'entrée</label>
                <p className="text-gray-900 font-mono text-sm">#{registre.id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Date de création</label>
                <p className="text-gray-900">{registre.created_at ? new Date(registre.created_at).toLocaleString('fr-FR') : 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Dernière modification</label>
                <p className="text-gray-900">{registre.updated_at ? new Date(registre.updated_at).toLocaleString('fr-FR') : 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Agent de santé</label>
                <p className="text-gray-900">{registre.agent_sante || 'Non spécifié'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrePfDetailsModal;
