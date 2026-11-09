import { useState, useCallback, useEffect } from 'react';
import { Search, User, Phone, Calendar, X, Check } from 'lucide-react';
import { apiService } from '../services/apiService.js';
import { Button } from './ui/Button.jsx';
import { Spinner } from './ui/Spinner.jsx';

/**
 * Composant de sélection d'un patient déjà enregistré.
 *
 * Reproduit le fonctionnement validé dans SimpleConsultationModal :
 * - recherche avec debounce via l'endpoint /patients/search
 * - message explicite quand aucun résultat
 * - callback de retrait pour revenir à la saisie manuelle
 *
 * @param {Function} onPatientSelect   Callback appelé avec le patient choisi
 * @param {boolean}  [loading]         Désactive la recherche pendant l'enregistrement
 * @param {string}   [label]           Libellé affiché au-dessus du champ
 * @param {string}   [placeholder]     Placeholder du champ de recherche
 */
export default function PatientSearchInput({
  onPatientSelect,
  loading = false,
  label = 'Rechercher un patient existant (pré-remplit automatiquement)',
  placeholder = 'Rechercher un patient par nom, téléphone...',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const searchPatients = useCallback(async (term) => {
    if (!term || !term.trim()) {
      setPatients([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.searchPatients({ q: term.trim() });
      if (response.success) {
        const patientsData = response.data?.patients || response.data?.data || response.data || [];
        setPatients(Array.isArray(patientsData) ? patientsData : []);
      } else {
        setPatients([]);
      }
    } catch (error) {
      console.error('Erreur recherche patients:', error);
      setPatients([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchPatients(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, searchPatients]);

  const handlePatientClick = (patient) => {
    onPatientSelect(patient);
    setSearchTerm('');
    setPatients([]);
    setIsOpen(false);
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
    setIsOpen(true);
  };

  const handleBlur = () => {
    // Délai pour permettre le clic sur un résultat
    setTimeout(() => setIsOpen(false), 200);
  };

  const handleFocus = () => {
    if (searchTerm.trim()) {
      setIsOpen(true);
    }
  };

  return (
    <div>
      <label className="text-sm text-gray-500 mb-1 block">{label}</label>
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
            disabled={loading}
          />
          {(loading || isLoading) && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <Spinner size={16} />
            </div>
          )}
        </div>

        {isOpen && patients.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {patients.map((patient) => (
            <div
              key={patient.id}
              onMouseDown={(e) => {
                e.preventDefault();
                handlePatientClick(patient);
              }}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-teal-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">
                      {patient.nom} {patient.prenom}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {patient.telephone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {patient.telephone}
                        </span>
                      )}
                      {patient.age != null && patient.age !== '' && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {patient.age} ans
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-xs text-gray-400">
                    {patient.sexe === 'M' ? 'Homme' : patient.sexe === 'F' ? 'Femme' : ''}
                  </div>
                  <Check className="h-4 w-4 text-teal-600" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isOpen && searchTerm && patients.length === 0 && !isLoading && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="px-4 py-3 text-center text-gray-500">
            Aucun patient trouvé pour « {searchTerm} »
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

/**
 * Encadré affichant le patient sélectionné, avec action pour le retirer.
 *
 * @param {object}   patient        Patient sélectionné
 * @param {Function} [onClear]      Callback de retrait
 * @param {string}   [hint]         Texte d'explication sous le nom
 * @param {string}   [actionLabel]  Libellé du bouton (« Changer » par défaut)
 * @param {boolean}  [loading]      Désactive le bouton
 */
export function SelectedPatientBadge({ patient, onClear, hint, actionLabel = 'Changer', loading = false }) {
  if (!patient) return null;

  return (
    <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
          <User className="h-5 w-5 text-teal-600" />
        </div>
        <div className="min-w-0">
          <p className="font-medium text-teal-900 truncate">
            {patient.nom} {patient.prenom}
          </p>
          <p className="text-sm text-teal-700 truncate">
            {hint || 'Patient existant sélectionné'}
          </p>
        </div>
      </div>
      {onClear && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-teal-700 hover:bg-teal-100 shrink-0"
          onClick={onClear}
          disabled={loading}
        >
          <X className="h-4 w-4 mr-1" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
