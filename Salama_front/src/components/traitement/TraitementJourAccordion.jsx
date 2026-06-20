import { useState, useCallback } from 'react';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';
import MedicamentLigne from './MedicamentLigne.jsx';
import { formatDateFr } from '../../utils/traitementUtils.js';

export default function TraitementJourAccordion({
  jour,
  estOuvertParDefaut = false,
  onAjouterJour,
  onUpdateMedicament,
  onAjouterMedicament,
  editable,
  statut,
}) {
  const [ouvert, setOuvert] = useState(estOuvertParDefaut);

  const handleToggle = () => setOuvert((v) => !v);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    }
  };

  const handleUpdateMedicament = useCallback(
    (medicamentMisAJour) => {
      if (onUpdateMedicament) {
        onUpdateMedicament(jour.id, medicamentMisAJour);
      }
    },
    [jour.id, onUpdateMedicament]
  );

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={ouvert}
        onKeyDown={handleKeyDown}
        onClick={handleToggle}
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors select-none"
      >
        <div className="flex items-center gap-3">
          {ouvert ? (
            <ChevronDown className="h-4 w-4 text-gray-500 transition-transform" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500 transition-transform" />
          )}
          <span className="text-sm font-bold text-teal-700">
            J{jour.numero}
          </span>
          <span className="text-sm text-gray-500 font-medium">
            {formatDateFr(jour.date)}
          </span>
          {!ouvert && (
            <span className="text-xs text-gray-400 ml-2">
              {jour.medicaments?.length || 0} médicament
              {(jour.medicaments?.length || 0) > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {onAjouterJour && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAjouterJour(jour);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 transition-colors"
            title="Ajouter un jour suivant"
          >
            <Plus className="h-3 w-3" />
            Jour
          </button>
        )}
      </div>

      {ouvert && (
        <div className="border-t border-gray-200">
          {jour.medicaments && jour.medicaments.length > 0 ? (
            jour.medicaments.map((med) => (
              <MedicamentLigne
                key={med.id}
                medicament={med}
                onUpdateMedicament={handleUpdateMedicament}
                editable={editable}
                statut={statut}
              />
            ))
          ) : (
            <div className="px-4 py-6 text-center text-sm text-gray-400">
              Aucun médicament pour ce jour
            </div>
          )}

          {onAjouterMedicament && (
            <div className="px-4 py-2 border-t border-dashed border-gray-100">
              <button
                type="button"
                onClick={() => onAjouterMedicament(jour.id)}
                className="inline-flex items-center gap-1 text-xs text-teal-500 hover:text-teal-700 transition-colors"
              >
                <Plus className="h-3 w-3" />
                Ajouter un médicament
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
