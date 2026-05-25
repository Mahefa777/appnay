import { X, User, Activity, Phone, MapPin, Briefcase, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Badge } from './ui/Badge.jsx';

export default function TraitementDetailModal({ isOpen, onClose, entry }) {
  if (!isOpen || !entry) return null;

  // Formater une date en dd/mm/yyyy
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return null;
      return d.toLocaleDateString('fr-FR'); // ex: 10/03/2026
    } catch {
      return null;
    }
  };

  // ── Construire la liste des dates uniques triées ─────────────────────────
  // On parcourt tous les médicaments et on collecte toutes les date_1..date_5
  // On garde les valeurs brutes (yyyy-mm-dd) pour la clé, et on affiche en fr-FR
  const buildDateColumns = (traitements) => {
    const dateSet = new Set();
    traitements?.forEach(t => {
      for (let i = 1; i <= 5; i++) {
        const raw = t[`date_${i}`];
        if (raw) {
          // Normaliser : enlever la partie heure si présente
          const clean = raw.includes('T') ? raw.split('T')[0] : raw.split(' ')[0];
          dateSet.add(clean);
        }
      }
    });
    // Trier chronologiquement
    return Array.from(dateSet).sort();
  };

  // Pour un médicament et une date donnée, trouver la dose correspondante
  const getDoseForDate = (traitement, targetDateRaw) => {
  for (let i = 1; i <= 5; i++) {
    const raw = traitement[`date_${i}`];
    const dose = traitement[`dose_${i}`];

    if (!raw || !dose?.trim()) continue;

    const clean = raw.includes('T')
      ? raw.split('T')[0]
      : raw.split(' ')[0];

    if (clean === targetDateRaw) {
      return dose;
    }
  }

  return '';
};

  const dateColumns = buildDateColumns(entry.traitements);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="min-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-lg font-semibold">
              <User className="h-5 w-5 text-teal-600" />
              Détail du Dossier
            </span>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="h-5 w-5" />
            </button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">

          {/* ── Informations Patient ── */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">
              Informations Patient
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="font-semibold">{entry.nom} {entry.prenom}</span>
                {entry.age && <span className="text-gray-500">- {entry.age} ans</span>}
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{entry.telephone || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{entry.adresse || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{entry.profession || '—'}</span>
              </div>
            </div>
          </div>

          {/* ── Signes Vitaux ── */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 border-b pb-1">
              <Activity className="h-4 w-4 text-teal-600" /> Signes Vitaux
            </h3>
            <div className="flex flex-wrap gap-2">
              {entry.ta && (
                <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-800 text-sm px-3 py-1">
                  TA : {entry.ta}
                </Badge>
              )}
              {entry.temperature && (
                <Badge variant="outline" className="bg-orange-50 border-orange-200 text-orange-800 text-sm px-3 py-1">
                  T° : {entry.temperature}
                </Badge>
              )}
              {entry.spo2 && (
                <Badge variant="outline" className="bg-green-50 border-green-200 text-green-800 text-sm px-3 py-1">
                  SpO2 : {entry.spo2}
                </Badge>
              )}
              {entry.fc && (
                <Badge variant="outline" className="bg-red-50 border-red-200 text-red-800 text-sm px-3 py-1">
                  FC : {entry.fc}
                </Badge>
              )}
              {!entry.ta && !entry.temperature && !entry.spo2 && !entry.fc && (
                <span className="text-gray-400 text-sm">Aucun signe vital enregistré</span>
              )}
            </div>
          </div>

          {/* ── Tableau des traitements ── */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">
              Traitements
            </h3>

            {entry.traitements?.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      {/* Colonne Médicament */}
                      <th className="border-b border-r border-gray-200 px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap sticky left-0 bg-gray-50 z-10">
                        Médicament
                      </th>
                      {/* Colonne Type */}
                      <th className="border-b border-r border-gray-200 px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">
                        Type
                      </th>
                      {/* Une colonne par date réelle */}
                      {dateColumns.map(dateRaw => (
                        <th
                          key={dateRaw}
                          className="border-b border-r border-gray-200 px-3 py-2 text-center font-semibold text-teal-700 whitespace-nowrap"
                        >
                          {formatDate(dateRaw)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {entry.traitements.map((t, idx) => (
                      <tr
                        key={idx}
                        className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                      >
                        {/* Médicament */}
                        <td className="border-b border-r border-gray-200 px-3 py-2 font-medium text-gray-800 whitespace-nowrap sticky left-0 bg-inherit z-10">
                          {t.medicament}
                        </td>
                        {/* Type */}
                        <td className="border-b border-r border-gray-200 px-3 py-2 text-gray-500 whitespace-nowrap">
                          {t.type || '—'}
                        </td>
                        {/* Dose pour chaque date */}
                        {dateColumns.map(dateRaw => {
                          const dose = getDoseForDate(t, dateRaw);
                          return (
                            <td
                              key={dateRaw}
                              className="border-b border-r border-gray-200 px-3 py-2 text-center text-gray-700"
                            >
                              {dose
                                ? <span className="font-medium">{dose}</span>
                                : <span className="text-gray-300">—</span>
                              }
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-sm">Aucun traitement enregistré</p>
            )}
          </div>

          {/* ── Date de création ── */}
          <div className="border-t pt-3">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>Dossier créé le {formatDate(entry.created_at) || '—'}</span>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}