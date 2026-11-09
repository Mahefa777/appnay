import { useState, useCallback, useEffect } from 'react';
import { Search, User, Calendar, FileText, Pill, Package, Stethoscope, Clock, Building2, HeartPulse, UserCog, Microscope, Activity, CreditCard, ArrowLeftRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService.js';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import { Spinner } from './ui/Spinner.jsx';

const moduleIcons = {
  'patient': User,
  'consultation': Stethoscope,
  'medicament': Pill,
  'registre_pf': FileText,
  'traitement': Pill,
  'analyse': Microscope,
  'pharmacy': Building2,
  'materiel': Activity,
  'registre_cpn': HeartPulse,
  'rdv': Clock,
  'personnel': UserCog,
  'transaction': CreditCard,
};

export default function GlobalSearchInput() {
  const { isModuleAutorise } = useAbonnement();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  // Get active modules based on subscription
  const getActiveModules = useCallback(() => {
    const modules = [];
    if (isModuleAutorise('consultations')) modules.push('consultations');
    if (isModuleAutorise('laboratory')) modules.push('laboratory');
    if (isModuleAutorise('treatments')) modules.push('treatments');
    if (isModuleAutorise('pharmacy')) modules.push('pharmacy');
    if (isModuleAutorise('equipment')) modules.push('equipment');
    if (isModuleAutorise('registre_pf')) modules.push('registre_pf');
    if (isModuleAutorise('registre_cpn')) modules.push('registre_cpn');
    if (isModuleAutorise('waiting_queue')) modules.push('waiting_queue');
    if (isModuleAutorise('billing')) modules.push('billing');
    return modules;
  }, [isModuleAutorise]);

  const searchGlobal = useCallback(async (term) => {
    if (!term.trim() || term.length < 2) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const activeModules = getActiveModules();
      const response = await apiService.globalSearch({ q: term, active_modules: activeModules });
      if (response.success) {
        setResults(response.data || []);
      } else {
        console.error('Search failed:', response.message);
        setResults([]);
      }
    } catch (error) {
      console.error('Erreur recherche globale:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [getActiveModules]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchGlobal(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, searchGlobal]);

  const handleResultClick = (result) => {
    if (result.url) {
      navigate(result.url);
    }
    setSearchTerm('');
    setResults([]);
    setIsOpen(false);
  };

  const iconMap = {
    'patient': User,
    'consultation': Stethoscope,
    'medicament': Pill,
    'registre_pf': FileText,
    'traitement': Pill,
    'analyse': Microscope,
    'pharmacy': Building2,
    'materiel': Activity,
    'registre_cpn': HeartPulse,
    'rdv': Clock,
    'personnel': UserCog,
    'movement': ArrowLeftRight,
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsOpen(true);
  };

  const handleBlur = () => {
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handleFocus = () => {
    if (searchTerm.trim() && results.length > 0) {
      setIsOpen(true);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Rechercher..."
          className="w-full pl-8 sm:pl-9 pr-3 sm:pr-4 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 transition-all"
        />
        {isLoading && (
          <div className="absolute right-2.5 sm:right-3 top-1/2 transform -translate-y-1/2">
            <Spinner size={14} className="sm:h-4 sm:w-4" />
          </div>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-[85vw] max-w-md sm:w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-80 sm:max-h-96 overflow-auto left-0">
          {results.map((result) => {
            const ResultIcon = iconMap[result.type] || FileText;
            return (
              <div
                key={`${result.type}-${result.id}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleResultClick(result);
                }}
                className="px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0 flex items-center gap-3"
              >
                <ResultIcon className="h-4 w-4 text-gray-400" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {result.label}
                  </p>
                  {result.sublabel && (
                    <p className="text-sm text-gray-500 truncate">
                      {result.sublabel}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isOpen && searchTerm && results.length === 0 && !isLoading && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="px-4 py-3 text-center text-gray-500">
            Aucun résultat trouvé pour "{searchTerm}"
          </div>
        </div>
      )}
    </div>
  );
}
