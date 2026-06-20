import { useState, useCallback, useEffect, useRef } from 'react';
import { Plus, X } from 'lucide-react';
import Autocomplete from '../ui/Autocomplete.jsx';
import apiService from '../../services/apiService.js';
import { cn } from '../../lib/utils';
import { grouperAdministrationsParPeriode, getPeriodesTriees, getHeureCourante, genererId } from '../../utils/traitementUtils.js';


const PLACEHOLDER_HEURE = 'heure';
const PLACEHOLDER_DOSE = 'dose';

const PERIODES_SIMPLES = [
  { nom: 'Matin', ordre: 1 },
  { nom: 'Midi', ordre: 2 },
  { nom: 'Soir', ordre: 3 },
];

export default function MedicamentLigne({ medicament, onUpdateMedicament, editable, statut }) {
  const isHospitalise = statut === 'hospitalise';
  const [groupes, setGroupes] = useState(() =>
    grouperAdministrationsParPeriode(medicament.administrations)
  );
  const [medicineData, setMedicineData] = useState(() => medicament._medicineData || null);

  useEffect(() => {
    setGroupes(grouperAdministrationsParPeriode(medicament.administrations));
  }, [medicament.administrations]);

  const majGroupes = useCallback((admins) => {
    setGroupes(grouperAdministrationsParPeriode(admins));
  }, []);

  const handleValiderDose = useCallback((admId, doseValue) => {
    if (!doseValue || !doseValue.trim()) return;

    const nouvelles = medicament.administrations.map((a) => {
      if (a.id !== admId) return a;
      return { ...a, dose: doseValue.trim(), heure: isHospitalise ? getHeureCourante() : '' };
    });

    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes, isHospitalise]);

  const handleAjouterAdministration = useCallback(() => {
    const nouvelle = {
      id: genererId(),
      heure: '',
      dose: '',
    };
    const nouvelles = [...medicament.administrations, nouvelle];
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes]);

  const handleSupprimerAdministration = useCallback((admId) => {
    const nouvelles = medicament.administrations.filter((a) => a.id !== admId);
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes]);

  const handleChangerHeureManuellement = useCallback((admId, nouvelleHeure) => {
    const nouvelles = medicament.administrations.map((a) => {
      if (a.id !== admId) return a;
      return { ...a, heure: nouvelleHeure };
    });
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes]);

  const handleChangerNom = useCallback((nouveauNom) => {
    setMedicineData(null);
    const misAJour = { ...medicament, nom: nouveauNom, _medicineData: null };
    onUpdateMedicament(misAJour);
  }, [medicament, onUpdateMedicament]);

  const handleSelectMedicine = useCallback((selected) => {
    if (selected && typeof selected === 'object' && selected.id) {
      setMedicineData(selected);
      const misAJour = {
        ...medicament,
        nom: selected.nom || selected.name || '',
        _medicineData: selected,
      };
      onUpdateMedicament(misAJour);
    }
  }, [medicament, onUpdateMedicament]);

  const stockQty = medicineData?.quantite ?? medicineData?.stock_quantity;
  const seuil = medicineData?.seuil_alerte ?? medicineData?.min_stock_level ?? 0;
  const stockStatus = stockQty !== undefined
    ? stockQty <= 0 ? 'rupture'
      : stockQty <= seuil ? 'faible'
        : 'ok'
    : null;

  const aDesHeuresRenseignees = medicament.administrations.some((a) => a.heure);
  const periodesListe = getPeriodesTriees().filter((p) => groupes[p.nom] && groupes[p.nom].length > 0);

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <div className="px-4 py-3 bg-gray-50/50">
        {editable ? (
          <div className="flex items-center gap-2">
            <Autocomplete
              value={medicament.nom}
              onChange={(value) => {
                if (typeof value === 'string') {
                  handleChangerNom(value);
                } else if (value && typeof value === 'object') {
                  handleSelectMedicine(value);
                } else {
                  handleChangerNom('');
                }
              }}
              onSearch={async (query) => {
                if (!query || !query.trim()) {
                  return [];
                }

                const response = await apiService.getMedicines({ search: query.trim(), per_page: 100 });
                if (!response.success) {
                  return [];
                }

                const data = Array.isArray(response.data)
                  ? response.data
                  : response.data?.data || [];

                return data.map((med) => ({
                  ...med,
                  nom: med.nom || med.name || '',
                  id: med.id ?? med.nom ?? med.name,
                }));
              }}
              placeholder="Nom du médicament"
              displayField="nom"
              valueField="id"
              floatingTop={true}
              className="h-8 text-sm font-semibold"
              renderSuggestion={(s) => (
                <div className="flex flex-col">
                  <span className="font-medium">{s.nom}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={cn(
                      'text-xs font-medium px-1.5 py-0.5 rounded',
                      (s.quantite ?? s.stock_quantity ?? 0) <= 0
                        ? 'bg-red-100 text-red-700'
                        : (s.quantite ?? s.stock_quantity ?? 0) <= (s.seuil_alerte ?? s.min_stock_level ?? 0)
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                    )}>
                      Stock: {s.quantite ?? s.stock_quantity ?? 0}
                    </span>
                    {(s.prix !== undefined || s.price !== undefined) && (
                      <span className="text-xs text-gray-400">
                        {(s.prix ?? s.price)?.toLocaleString()} F
                      </span>
                    )}
                  </div>
                </div>
              )}
            />
            {stockStatus && (
              <span className={cn(
                'text-xs font-medium px-1.5 py-0.5 rounded whitespace-nowrap',
                stockStatus === 'rupture' && 'bg-red-100 text-red-700',
                stockStatus === 'faible' && 'bg-yellow-100 text-yellow-700',
                stockStatus === 'ok' && 'bg-green-100 text-green-700'
              )}>
                Stock: {stockQty}
                {stockStatus === 'rupture' && ' (Rupture)'}
                {stockStatus === 'faible' && ` (Seuil: ${seuil})`}
              </span>
            )}
          </div>
        ) : (
          <span className="text-sm font-semibold text-gray-800">{medicament.nom}</span>
        )}
      </div>

      <div className="overflow-x-auto">
        {isHospitalise ? (
          <>
            {aDesHeuresRenseignees && periodesListe.length > 0 ? (
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="w-24 min-w-[6rem] border-r border-gray-200 px-2 py-2" />
                    {periodesListe
                      .sort((a, b) => a.ordre - b.ordre)
                      .map((p) => (
                        <th
                          key={p.nom}
                          colSpan={
                            groupes[p.nom].filter((a) => a.heure).length +
                            (medicament.administrations.filter((a) => !a.heure).length > 0 &&
                            Object.keys(groupes).filter((k) => groupes[k].length > 0).length === 0
                              ? 1
                              : 0)
                          }
                          className="border-r border-gray-200 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50/50"
                        >
                          {p.nom}
                        </th>
                      ))}
                    <th className="w-12 px-2 py-2" />
                  </tr>
                  <tr className="bg-gray-50/30">
                    <th className="border-r border-b border-gray-200 px-2 py-1 text-xs font-medium text-gray-500" />
                    {periodesListe
                      .sort((a, b) => a.ordre - b.ordre)
                      .map((p) =>
                        groupes[p.nom].map((adm) => (
                          <th
                            key={adm.id}
                            className="border-r border-b border-gray-200 px-1 py-1 text-center"
                          >
                            <div className="flex items-center justify-center gap-0.5">
                              <span className="text-[10px] text-gray-400 font-medium">{adm.heure}</span>
                              {adm.heure && (
                                <button
                                  type="button"
                                  onClick={() => handleSupprimerAdministration(adm.id)}
                                  className="p-0.5 text-gray-300 hover:text-red-500 transition-colors"
                                  title="Supprimer"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </th>
                        ))
                      )}
                    <th className="border-b border-gray-200 px-2 py-1" />
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border-r border-gray-200 px-2 py-1.5 text-xs font-medium text-gray-500">
                      Dose
                    </td>
                    {periodesListe
                      .sort((a, b) => a.ordre - b.ordre)
                      .map((p) =>
                        groupes[p.nom].map((adm) => (
                          <td key={adm.id} className="border-r border-gray-200 px-1 py-1.5 text-center">
                            <span className="text-sm font-medium text-gray-800">
                              {adm.dose}
                            </span>
                          </td>
                        ))
                      )}
                    <td className="px-2 py-1.5" />
                  </tr>
                </tbody>
              </table>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 px-4 py-2">
              {!aDesHeuresRenseignees || periodesListe.length === 0
                ? medicament.administrations.map((adm) => (
                    <DoseCell
                      key={adm.id}
                      administration={adm}
                      onValiderDose={handleValiderDose}
                      onChangerHeure={handleChangerHeureManuellement}
                      onSupprimer={handleSupprimerAdministration}
                    />
                  ))
                : null}

              {aDesHeuresRenseignees && periodesListe.length > 0 && (
                <>
                  {medicament.administrations
                    .filter((a) => !a.heure)
                    .map((adm) => (
                      <DoseCell
                        key={adm.id}
                        administration={adm}
                        onValiderDose={handleValiderDose}
                        onChangerHeure={handleChangerHeureManuellement}
                        onSupprimer={handleSupprimerAdministration}
                      />
                    ))}
                </>
              )}

              <button
                type="button"
                onClick={handleAjouterAdministration}
                className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-dashed border-teal-400 text-teal-500 hover:bg-teal-50 hover:border-teal-500 transition-colors flex-shrink-0"
                title="Ajouter une administration"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          /* Mode ambulatoire: tableau simple Matin / Midi / Soir */
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-24 min-w-[6rem] border-r border-gray-200 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50/50">
                  Période
                </th>
                {PERIODES_SIMPLES.map((p) => (
                  <th
                    key={p.nom}
                    className="border-r border-gray-200 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50/50"
                  >
                    {p.nom}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border-r border-gray-200 px-2 py-1.5 text-xs font-medium text-gray-500">
                  Dose
                </td>
                {PERIODES_SIMPLES.map((p, i) => {
                  const adm = medicament.administrations[i];
                  return (
                    <td key={p.nom} className="border-r border-gray-200 px-2 py-1.5 text-center">
                      {editable ? (
                        <input
                          type="text"
                          value={adm?.dose || ''}
                          onChange={(e) => {
                            const nouvelles = [...medicament.administrations];
                            if (nouvelles[i]) {
                              nouvelles[i] = { ...nouvelles[i], dose: e.target.value };
                            } else {
                              nouvelles[i] = { id: `${medicament.id || medicament.nom}-${p.nom}`, heure: '', dose: e.target.value };
                            }
                            const misAJour = { ...medicament, administrations: nouvelles };
                            onUpdateMedicament(misAJour);
                          }}
                          placeholder="dose"
                          className="w-full h-8 text-sm text-center border border-gray-200 rounded outline-none bg-white p-1 focus:border-teal-400 placeholder:text-gray-300"
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-800">
                          {adm?.dose || '-'}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function DoseCell({ administration, onValiderDose, onChangerHeure, onSupprimer }) {
  const inputRef = useRef(null);
  const [doseValue, setDoseValue] = useState(administration.dose || '');
  const [heureValue, setHeureValue] = useState(administration.heure || '');
  const [editHeure, setEditHeure] = useState(false);
  const [editDose, setEditDose] = useState(false);

  useEffect(() => {
    setDoseValue(administration.dose || '');
  }, [administration.dose]);

  useEffect(() => {
    setHeureValue(administration.heure || '');
  }, [administration.heure]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && doseValue.trim()) {
      onValiderDose(administration.id, doseValue.trim());
      setEditDose(false);
    }
    if (e.key === 'Escape') {
      setDoseValue(administration.dose || '');
      setEditDose(false);
    }
  };

  const handleHeureKeyDown = (e) => {
    if (e.key === 'Enter' && heureValue.trim()) {
      onChangerHeure(administration.id, heureValue.trim());
      setEditHeure(false);
    }
    if (e.key === 'Escape') {
      setHeureValue(administration.heure || '');
      setEditHeure(false);
    }
  };

  const isRempli = !!(administration.heure && administration.dose);

  return (
    <div className="inline-flex items-stretch border border-gray-200 rounded-md overflow-hidden">
      <div className="flex flex-col items-stretch">
        <div
          className="relative flex items-center border-b border-gray-200 px-2 py-0.5 min-w-[5rem] cursor-default"
          onDoubleClick={() => {
            setHeureValue(administration.heure || '');
            setEditHeure(true);
          }}
          title="Double-cliquer pour modifier l'heure"
        >
          {editHeure ? (
            <input
              type="time"
              value={heureValue}
              onChange={(e) => setHeureValue(e.target.value)}
              onKeyDown={handleHeureKeyDown}
              onBlur={() => setEditHeure(false)}
              className="w-full h-6 text-xs text-center border-none outline-none bg-transparent p-0"
              autoFocus
            />
          ) : (
            <span
              className={`text-xs text-center w-full ${
                administration.heure ? 'text-gray-700 font-medium' : 'text-gray-400 italic'
              }`}
            >
              {administration.heure || PLACEHOLDER_HEURE}
            </span>
          )}
        </div>
        <div className="flex items-center px-2 py-0.5 min-w-[5rem]">
          {administration.heure ? (
            editDose ? (
              <input
                ref={inputRef}
                type="text"
                value={doseValue}
                onChange={(e) => setDoseValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => {
                  if (doseValue.trim()) {
                    onValiderDose(administration.id, doseValue.trim());
                  } else {
                    setDoseValue(administration.dose || '');
                  }
                  setEditDose(false);
                }}
                placeholder={PLACEHOLDER_DOSE}
                className="w-full h-7 text-xs text-center border border-teal-200 rounded outline-none bg-white p-0 placeholder:text-gray-400 placeholder:italic"
                autoFocus
              />
            ) : (
              <span
                className={`text-xs text-center w-full cursor-default ${
                  administration.dose ? 'text-gray-700 font-medium' : 'text-gray-400 italic'
                }`}
                onDoubleClick={() => {
                  setDoseValue(administration.dose || '');
                  setEditDose(true);
                }}
                title="Double-cliquer pour modifier la dose"
              >
                {administration.dose || PLACEHOLDER_DOSE}
              </span>
            )
          ) : (
            <input
              ref={inputRef}
              type="text"
              value={doseValue}
              onChange={(e) => setDoseValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={PLACEHOLDER_DOSE}
              className="w-full h-7 text-xs text-center border-none outline-none bg-transparent p-0 placeholder:text-gray-400 placeholder:italic"
            />
          )}
        </div>
      </div>
      {administration.heure && (
        <button
          type="button"
          onClick={() => onSupprimer(administration.id)}
          className="px-1 flex items-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Supprimer"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
