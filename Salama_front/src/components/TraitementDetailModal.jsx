import { useMemo, useEffect, useState } from 'react';
import { X, User, Activity, Phone, MapPin, Briefcase, Calendar, Clock, Pill, Syringe } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Badge } from './ui/Badge.jsx';
import { formatDateFr } from '../utils/traitementUtils.js';
import { getSexeLabel } from '../lib/statusUtils.js';
import apiService from '../services/apiService.js';

export default function TraitementDetailModal({ isOpen, onClose, entry }) {
  const [detailEntry, setDetailEntry] = useState(entry);
  const [loadingTraitements, setLoadingTraitements] = useState(false);
  const [errorTraitements, setErrorTraitements] = useState(null);

  useEffect(() => {
    if (!isOpen || !entry) return;

    setDetailEntry(entry);
    setErrorTraitements(null);

    const loadTraitementDetails = async () => {
      setLoadingTraitements(true);
      try {
        const response = await apiService.getTraitement(entry.id);
        if (response.success) {
          const dossier = response.data?.data ?? response.data ?? null;
          if (dossier) {
            setDetailEntry(dossier);
          } else {
            setErrorTraitements('Aucun détail disponible pour ce dossier');
          }
        } else {
          setErrorTraitements(response.message || 'Erreur de chargement');
        }
      } catch (err) {
        setErrorTraitements('Erreur de connexion au serveur');
      } finally {
        setLoadingTraitements(false);
      }
    };

    loadTraitementDetails();
  }, [isOpen, entry]);

  useEffect(() => {
    if (!isOpen) {
      setDetailEntry(null);
      setErrorTraitements(null);
      setLoadingTraitements(false);
    }
  }, [isOpen]);

  // Always compute a stable `activeEntry` so hooks order doesn't change between renders
  const activeEntry = detailEntry || entry || {};
  const traitements = useMemo(() => {
    if (!activeEntry?.traitements) return [];
    if (Array.isArray(activeEntry.traitements)) return activeEntry.traitements;
    if (Array.isArray(activeEntry.traitements?.data)) return activeEntry.traitements.data;
    return [];
  }, [activeEntry]);

  const joursGroupes = useMemo(() => {
    const map = {};

    traitements.forEach((t) => {
      const dateStr = t.date ? t.date.split('T')[0] : 'Sans date';
      if (!map[dateStr]) map[dateStr] = {};

      const groupeKey = `${t.medicament || '—'}|${t.type_traitement || 'normal'}|${t.nbr_jours ?? ''}`;
      if (!map[dateStr][groupeKey]) {
        map[dateStr][groupeKey] = {
          medicament: t.medicament || '—',
          type_traitement: t.type_traitement || 'normal',
          nbr_jours: t.nbr_jours ?? null,
          statut: t.fait ? 'Fait' : (t.actif === false ? 'Inactif' : 'En attente'),
          actif: t.actif,
          administrations: [],
        };
      }

      map[dateStr][groupeKey].administrations.push({
        heure: t.heure_prise || '—',
        dose: t.qte != null ? String(t.qte) : '—',
        fait: t.fait,
      });
    });

    return Object.entries(map)
      .map(([date, groupes]) => ({
        date,
        medicaments: Object.values(groupes),
      }))
      .sort((a, b) => {
        if (a.date === 'Sans date') return 1;
        if (b.date === 'Sans date') return -1;
        return a.date.localeCompare(b.date);
      });
  }, [traitements]);

  const medicamentsUniques = useMemo(() => {
    const set = new Set();
    traitements.forEach((t) => { if (t.medicament) set.add(t.medicament); });
    return Array.from(set);
  }, [traitements]);

  const totalPrises = traitements.length;
  // Ne rien rendre si le modal est fermé — après tous les hooks
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="min-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-lg font-semibold">
              <User className="h-5 w-5 text-teal-600" />
              Détail du Dossier de Traitement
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="font-semibold">{activeEntry.nom} {activeEntry.prenom}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 shrink-0">Âge :</span>
                <span>{activeEntry.age || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 shrink-0">Sexe :</span>
                <span>{getSexeLabel(activeEntry.sexe) || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{activeEntry.telephone || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{activeEntry.adresse || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{activeEntry.profession || '—'}</span>
              </div>
            </div>
          </div>

          {/* ── Signes Vitaux ── */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 border-b pb-1">
              <Activity className="h-4 w-4 text-teal-600" /> Signes Vitaux
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeEntry.ta && <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-800 text-sm px-3 py-1">TA : {activeEntry.ta}</Badge>}
              {activeEntry.temperature && <Badge variant="outline" className="bg-orange-50 border-orange-200 text-orange-800 text-sm px-3 py-1">T° : {activeEntry.temperature}</Badge>}
              {activeEntry.spo2 && <Badge variant="outline" className="bg-green-50 border-green-200 text-green-800 text-sm px-3 py-1">SpO2 : {activeEntry.spo2}</Badge>}
              {activeEntry.fc && <Badge variant="outline" className="bg-red-50 border-red-200 text-red-800 text-sm px-3 py-1">FC : {activeEntry.fc}</Badge>}
              {!activeEntry.ta && !activeEntry.temperature && !activeEntry.spo2 && !activeEntry.fc && (
                <span className="text-gray-400 text-sm">Aucun signe vital enregistré</span>
              )}
            </div>
          </div>

          {/* ── Traitements : vue complète par jour ── */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1 flex items-center gap-2">
              <Pill className="h-4 w-4 text-teal-600" /> Traitements prescrits
              <Badge variant="outline" className="ml-auto text-xs">{totalPrises} administration{totalPrises > 1 ? 's' : ''}</Badge>
            </h3>

            {loadingTraitements ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Chargement des traitements...</p>
              </div>
            ) : errorTraitements ? (
              <div className="text-red-600 text-sm py-6 text-center">{errorTraitements}</div>
            ) : traitements.length === 0 ? (
              <p className="text-gray-400 text-sm">Aucun traitement enregistré</p>
            ) : (
              <div className="space-y-6">
                {joursGroupes.map((jour) => (
                  <div key={jour.date} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-teal-50 px-4 py-2.5 flex items-center gap-2 border-b border-gray-200">
                      <Calendar className="h-4 w-4 text-teal-600" />
                      <span className="font-semibold text-teal-800">{jour.date === 'Sans date' ? 'Date non précisée' : formatDateFr(jour.date)}</span>
                      <Badge variant="outline" className="ml-auto text-xs bg-white">{jour.medicaments.length} médicament{jour.medicaments.length > 1 ? 's' : ''}</Badge>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="px-4 py-2 text-left font-semibold text-gray-600">Médicament</th>
                            <th className="px-3 py-2 text-left font-semibold text-gray-600">Type</th>
                            <th className="px-3 py-2 text-center font-semibold text-gray-600">Nbr Jours</th>
                            <th className="px-3 py-2 text-center font-semibold text-gray-600">Heure</th>
                            <th className="px-3 py-2 text-center font-semibold text-gray-600">Dose</th>
                            <th className="px-3 py-2 text-center font-semibold text-gray-600">Statut</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {jour.medicaments.map((med, medIdx) => (
                            <tr key={`${jour.date}-${med.medicament}-${medIdx}`} className={medIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                              <td className="px-4 py-2.5 font-medium text-gray-800" colSpan={6}>
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-2 text-sm">
                                    <Syringe className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                                    <span className="font-semibold">{med.medicament}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                    <span>Type : {med.type_traitement}</span>
                                    <span>Jours : {med.nbr_jours ?? '—'}</span>
                                    <span>Statut : {med.statut}</span>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {jour.medicaments.flatMap((med, medIdx) => (
                            med.administrations.map((adm, admIdx) => (
                              <tr key={`${jour.date}-${med.medicament}-${medIdx}-adm-${admIdx}`} className={(medIdx + admIdx) % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                                <td className="px-4 py-2.5 text-gray-700">{med.medicament}</td>
                                <td className="px-3 py-2.5 text-gray-600">{med.type_traitement}</td>
                                <td className="px-3 py-2.5 text-center text-gray-700">{med.nbr_jours ?? '—'}</td>
                                <td className="px-3 py-2.5 text-center">
                                  <span className="inline-flex items-center gap-1 text-gray-700">
                                    <Clock className="h-3 w-3 text-gray-400" />
                                    {adm.heure}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-center font-medium text-gray-800">{adm.dose}</td>
                                <td className="px-3 py-2.5 text-center">
                                  <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                    adm.fait
                                      ? 'bg-green-100 text-green-700'
                                      : med.actif === false
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {adm.fait ? 'Fait' : med.actif === false ? 'Inactif' : 'En attente'}
                                  </span>
                                </td>
                              </tr>
                            ))
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Récapitulatif ── */}
          <div className="border-t pt-3 flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              <span>Dossier créé le {formatDateFr(activeEntry.created_at ? activeEntry.created_at.split('T')[0] : '') || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Pill className="h-3.5 w-3.5" />
              <span>{medicamentsUniques.length} médicament{medicamentsUniques.length > 1 ? 's' : ''}</span>
              <span>·</span>
              <span>{totalPrises} administration{totalPrises > 1 ? 's' : ''}</span>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
