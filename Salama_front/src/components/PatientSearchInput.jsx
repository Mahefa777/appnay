import { useState, useCallback, useEffect } from 'react';
import { Search, User, Phone, Calendar } from 'lucide-react';
import { apiService } from '../services/apiService.js';
import { toast } from 'sonner';

export default function PatientSearchInput({ onPatientSelect, loading = false }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const searchPatients = useCallback(async (term) => {
    if (!term.trim()) {
      setPatients([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.searchPatients({ q: term });
      if (response.success) {
        const patientsData = response.data?.patients || response.data?.data || response.data || [];
        setPatients(Array.isArray(patientsData) ? patientsData : []);
      } else {
        toast.error('Erreur lors de la recherche');
        setPatients([]);
      }
    } catch (error) {
      console.error('Erreur recherche patients:', error);
      toast.error('Erreur lors de la recherche');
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
    const value = e.target.value;
    setSearchTerm(value);
    setIsOpen(true);
  };

  const handleBlur = () => {
    // Délai pour permettre le clic sur un résultat
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handleFocus = () => {
    if (searchTerm.trim()) {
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
          placeholder="Rechercher un patient par nom, téléphone..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          disabled={loading}
        />
        {(loading || isLoading) && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-500"></div>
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
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-teal-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {patient.nom} {patient.prenom}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {patient.telephone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {patient.age} ans
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-400">
                  {patient.sexe === 'M' ? 'Homme' : 'Femme'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isOpen && searchTerm && patients.length === 0 && !isLoading && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="px-4 py-3 text-center text-gray-500">
            Aucun patient trouvé pour "{searchTerm}"
          </div>
        </div>
      )}
    </div>
  );
}
