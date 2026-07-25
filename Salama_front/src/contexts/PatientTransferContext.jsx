import { createContext, useContext, useState } from 'react';

const PatientTransferContext = createContext(null);

/**
 * Données transférées après une consultation :
 * {
 *   statut: 'hospitalise' | 'traitement_continue' | 'echographie' | ...
 *   patient: { nom, prenom, age, sexe, adresse, telephone, profession }
 *   signes_vitaux: { tension, temperature, spo2, fc, poids, taille }
 *   consultation_id: number
 * }
 */
export function PatientTransferProvider({ children }) {
  const [transferData, setTransferData] = useState(null);

  // Appelé après la création d'une consultation
  const setTransfer = (statut, patient, signesVitaux, consultationId, extraData = {}) => {
    setTransferData({
      statut,
      patient,
      signes_vitaux: signesVitaux,
      consultation_id: consultationId,
      ...extraData,
    });
  };

  // Appelé après que le module cible a récupéré les données
  const clearTransfer = () => setTransferData(null);

  return (
    <PatientTransferContext.Provider value={{ transferData, setTransfer, clearTransfer }}>
      {children}
    </PatientTransferContext.Provider>
  );
}

export const usePatientTransfer = () => useContext(PatientTransferContext);
