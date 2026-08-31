import React from 'react';
import { X, Calendar, Clock, User, FileText, Heart, Activity, DollarSign, Stethoscope, AlertCircle } from 'lucide-react';
import { getTypeConsultationLabel, getPaymentStatusLabel, getSexeLabel } from '../lib/statusUtils.js';
import { useSettings } from '../contexts/SettingsContext.jsx';

const ConsultationDetailsModal = ({ isOpen, onClose, consultation }) => {
  const { devise } = useSettings();
  if (!isOpen || !consultation) return null;

  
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

  const formatTime = (timeString) => {
    if (!timeString) return 'Non spécifié';
    return timeString.slice(0, 5);
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'Non spécifié';
    const n = parseFloat(amount) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M ' + devise;
    if (n >= 1000) return (n / 1000).toFixed(0) + 'k ' + devise;
    return n.toLocaleString('fr-FR') + ' ' + devise;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'paye': { bg: 'bg-green-100', text: 'text-green-800', label: 'Payé' },
      'pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En attente' },
      'impaye': { bg: 'bg-red-100', text: 'text-red-800', label: 'Impayé' }
    };
    
    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: getPaymentStatusLabel(status) };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getTDRBadge = (tdr) => {
    if (!tdr) return <span className="text-gray-500">Non effectué</span>;
    
    const tdrConfig = {
      'positif': { bg: 'bg-red-100', text: 'text-red-800', label: 'Positif' },
      'negatif': { bg: 'bg-green-100', text: 'text-green-800', label: 'Négatif' }
    };
    
    const config = tdrConfig[tdr] || { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Non défini' };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getMotifLabel = (c) => {
    if (!c) return 'Non spécifié';

    const rawMotif = c.motif || c.reason;

    const motifsMap = {
      'consultation_generale': 'Consultation générale',
      'consultation_specialisee': 'Consultation spécialisée',
      'urgence': 'Urgence',
      'controle': 'Contrôle de suivi',
      'vaccination': 'Vaccination',
      'examen_complementaire': 'Examen complémentaire',
      'autre': 'Autre',
      'generale': 'Consultation générale',
      'hospitalise': 'Hospitalisé',
      'traitement_continue': 'Traitement continu',
      'echographie': 'Échographie',
      'analyses': 'Analyses',
      'planification_familiale': 'Planification familiale',
      'consultation_prenatale': 'Consultation prénatale'
    };

    let result = '';

    if (rawMotif) {
      result = motifsMap[rawMotif] || rawMotif;
    }

    if ((!result || result === 'Autre' || rawMotif === 'autre') && c.autre_motif) {
      result = c.autre_motif;
    }

    if (!result && c.statut) {
      result = motifsMap[c.statut] || c.statut;
    }

    if (!result) return 'Non spécifié';

    return typeof result === 'string' ? result.replace(/_/g, ' ') : result;
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Détails de la consultation</h2>
            <p className="text-sm text-gray-500 mt-1">
              {formatDate(consultation.consultation_date)} à {formatTime(consultation.consultation_time)}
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
                <label className="text-sm font-medium text-gray-600">Nom complet</label>
                <p className="text-gray-900">{consultation.nom} {consultation.prenom}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Âge</label>
                <p className="text-gray-900">{consultation.age} ans</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Sexe</label>
                <p className="text-gray-900">{getSexeLabel(consultation.sexe)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Téléphone</label>
                <p className="text-gray-900">{consultation.telephone || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Profession</label>
                <p className="text-gray-900">{consultation.profession || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Adresse</label>
                <p className="text-gray-900">{consultation.adresse || 'Non spécifié'}</p>
              </div>
              {consultation.ddr && (
                <div>
                  <label className="text-sm font-medium text-gray-600">DDR</label>
                  <p className="text-gray-900">{formatDate(consultation.ddr)}</p>
                </div>
              )}
              {consultation.groupe_sanguin && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Groupe sanguin</label>
                  <p className="text-gray-900">{consultation.groupe_sanguin}</p>
                </div>
              )}
            </div>
          </div>

          {/* Signes Vitaux */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-600" />
              Signes Vitaux
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Tension</label>
                <p className="text-gray-900">{consultation.tension || 'Non mesuré'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Température</label>
                <p className="text-gray-900">{consultation.temperature ? `${consultation.temperature}°C` : 'Non mesuré'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Glycémie</label>
                <p className="text-gray-900">{consultation.glycemie || 'Non mesuré'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">SPO2</label>
                <p className="text-gray-900">{consultation.spo2 ? `${consultation.spo2}%` : 'Non mesuré'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Fréquence Cardiaque</label>
                <p className="text-gray-900">{consultation.fc ? `${consultation.fc} bpm` : 'Non mesuré'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">TDR</label>
                <p className="text-gray-900">{getTDRBadge(consultation.tdr)}</p>
              </div>
            </div>
          </div>

          {/* Détails Consultation */}
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-green-600" />
              Détails de la Consultation
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Motif de consultation</label>
                <p className="text-gray-900 font-medium">{getMotifLabel(consultation)}</p>
              </div>
              {consultation.autre_motif && (consultation.motif !== 'autre' && consultation.reason !== 'autre') && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Précision du motif</label>
                  <p className="text-gray-900">{consultation.autre_motif}</p>
                </div>
              )}
            </div>
          </div>

          {/* Informations Médicales Complémentaires */}
          <div className="bg-purple-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-purple-600" />
              Informations Médicales Complémentaires
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Antécédents médicaux</label>
                <p className="text-gray-900 whitespace-pre-wrap">{consultation.antecedents_medicaux || 'Non spécifié'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Traitement déjà reçu</label>
                <p className="text-gray-900 whitespace-pre-wrap">{consultation.traitement_recu || 'Non spécifié'}</p>
              </div>
              {consultation.allergies && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Allergies</label>
                  <p className="text-gray-900 whitespace-pre-wrap">{consultation.allergies}</p>
                </div>
              )}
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
                <label className="text-sm font-medium text-gray-600">Montant</label>
                <p className="text-gray-900 font-semibold">{formatCurrency(consultation.montant)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Statut de paiement</label>
                <p className="text-gray-900">{getStatusBadge(consultation.statut_paiement)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Type de consultation</label>
                <p className="text-gray-900">{getTypeConsultationLabel(consultation.type_consultation)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Médecin / Équipe de garde</label>
                <p className="text-gray-900">
                  {consultation.equipe_garde || 
                   consultation.agent_sante || 
                   consultation.doctor?.nom_complet || 
                   consultation.doctor?.name || 
                   (consultation.personnel ? `${consultation.personnel.nom || ''} ${consultation.personnel.prenom || ''}`.trim() : null) || 
                   consultation.created_by?.nom_complet || 
                   'Non spécifié'}
                </p>
              </div>
              {consultation.hdm && (
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600">HDM</label>
                  <p className="text-gray-900 whitespace-pre-wrap">{consultation.hdm}</p>
                </div>
              )}
              {consultation.cat && (
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600">CAT</label>
                  <p className="text-gray-900 whitespace-pre-wrap">{consultation.cat}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsultationDetailsModal;
