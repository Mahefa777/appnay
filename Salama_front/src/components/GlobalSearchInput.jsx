import { useState, useCallback, useEffect } from 'react';
import { Search, User, Calendar, FileText, Pill, Package, Stethoscope, Clock, Building2, HeartPulse, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService.js';

const moduleIcons = {
  'Patients': User,
  'Consultations': Stethoscope,
  'Traitements': FileText,
  'Médicaments': Pill,
  'Matériel': Package,
  'Registre PF': FileText,
  'Registre CPN/Echo': HeartPulse,
  'Rendez-vous': Clock,
  'Personnel': UserCog,
};

export default function GlobalSearchInput() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const searchGlobal = useCallback(async (term) => {
    if (!term.trim() || term.length < 2) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.globalSearch({ q: term });
      if (response.success) {
        setResults(response.data || []);
      } else {
        setResults([]);
      }
    } catch (error) {
      console.error('Erreur recherche globale:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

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
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Rechercher dans tous les modules..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-500"></div>
          </div>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-auto">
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
