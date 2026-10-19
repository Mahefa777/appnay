import { Navigate } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { normalizeRole } from '../constants/roles.js';
import { Spinner } from './ui/Spinner';

/**
 * Protège une route réservée à certains rôles (P6).
 *
 * Le filtrage du menu n'était fait que visuellement dans `LayoutNew` : en
 * saisissant l'URL directement, un médecin ouvrait des écrans réservés au
 * gérant (`/users`, `/settings`, `/financial-audit`…). Le backend refusait
 * bien les données (403), mais l'interface s'affichait (page vide trompeuse).
 * Cette garde ferme l'accès côté routeur et redirige vers le tableau de bord.
 *
 * @param {string[]} roles  Rôles canoniques autorisés (ex: ['admin']).
 */
export default function RoleGuard({ roles = [], children }) {
  const { personnel, loading } = usePersonnel();

  // Session encore en cours de vérification : on n'affiche rien de cache.
  if (loading) return <Spinner />;
  // Non connecté (la route parente LayoutNew redirige aussi) : sécurité en 2 temps.
  if (!personnel) return <Navigate to="/login" replace />;

  const currentRole = normalizeRole(personnel?.poste);
  if (!roles.includes(currentRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
