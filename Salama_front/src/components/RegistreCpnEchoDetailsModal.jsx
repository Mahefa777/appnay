import React from 'react';
import { X, Calendar, Clock, User, FileText, Heart, Activity, AlertCircle, Phone, MapPin, Briefcase } from 'lucide-react';

const RegistreCpnEchoDetailsModal = ({ isOpen, onClose, registre }) => {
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

  const detailRows = (rows) => rows.map(({label, value}, index) => (
    <div key={index} className="grid grid-cols-1 gap-1">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-gray-900 font-medium">{value || 'Non spécifié'}</span>
    </div>
  ));

  const isEcho = registre.type === 'Échographie';

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Détails du dossier</h2>
            <p className="text-sm text-gray-500">Type : {registre.type || 'Non spécifié'}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[80vh]">
          <section className="grid gap-4 md:grid-cols-2">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                <User className="h-5 w-5" />
                Informations patient
              </div>
              {detailRows([
                { label: 'Nom', value: registre.nom },
                { label: 'Prénom', value: registre.prenom },
                { label: 'Âge', value: registre.age ? `${registre.age} ans` : '' },
                { label: 'Téléphone', value: registre.telephone },
                { label: 'Adresse', value: registre.adresse },
                { label: 'Profession', value: registre.profession },
              ])}
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                <Calendar className="h-5 w-5" />
                Informations de suivi
              </div>
              {detailRows([
                { label: 'Date du registre', value: formatDate(registre.date_registre) },
                { label: 'RDV', value: isEcho ? formatDate(registre.rdv_echo) : formatDate(registre.rdv_cpn) },
                { label: 'DPA', value: isEcho ? formatDate(registre.dpa_echo) : formatDate(registre.dpa) },
                { label: 'DDR', value: formatDate(registre.ddr) },
                { label: 'SA', value: registre.sa },
              ])}
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                {isEcho ? <Activity className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
                {isEcho ? 'Informations Échographie' : 'Informations CPN'}
              </div>
              {isEcho ? (
                detailRows([
                  { label: 'Présentation', value: registre.presentation },
                  { label: 'Biométrie', value: registre.biometrie },
                  { label: 'Placenta', value: registre.placenta },
                  { label: 'Liquide amniotique', value: registre.liquide_amniotique },
                  { label: 'Compte rendu', value: registre.compte_rendu },
                ])
              ) : (
                detailRows([
                  { label: 'RDV CPN', value: formatDate(registre.rdv_cpn) },
                  { label: 'DDR', value: formatDate(registre.ddr) },
                  { label: 'DPA', value: formatDate(registre.dpa) },
                  { label: 'G', value: registre.gestite },
                  { label: 'P', value: registre.parite },
                  { label: 'A', value: registre.avortement },
                ])
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                <FileText className="h-5 w-5" />
                Observations et informations complémentaires
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-500">Observations</span>
                  <p className="text-gray-900 mt-1 whitespace-pre-wrap">{registre.observations || 'Non spécifié'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">G / P / A</span>
                  <p className="text-gray-900 mt-1">{`${registre.gestite || '-'} / ${registre.parite || '-'} / ${registre.avortement || '-'}`}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                <Phone className="h-5 w-5" />
                Coordonnées
              </div>
              {detailRows([
                { label: 'Téléphone', value: registre.telephone },
                { label: 'Adresse', value: registre.adresse },
                { label: 'Profession', value: registre.profession },
              ])}
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                <AlertCircle className="h-5 w-5" />
                Administration
              </div>
              {detailRows([
                { label: 'ID', value: registre.id ? `#${registre.id}` : '' },
                { label: 'Créé le', value: formatDate(registre.created_at) },
                { label: 'Modifié le', value: formatDate(registre.updated_at) },
              ])}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default RegistreCpnEchoDetailsModal;
