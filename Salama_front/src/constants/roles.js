/**
 * Source de vérité unique des rôles de l'application (miroir de App\Support\Roles).
 *
 * Rôles canoniques (5) :
 *   - admin      : gérant de l'établissement
 *   - medecin    : médecin
 *   - infirmier  : infirmier(ère)
 *   - sagefemme  : sage-femme / maïeuticienne
 *   - pharmacien : pharmacien(ne)
 */

export const ROLE_ADMIN = 'admin';
export const ROLE_MEDECIN = 'medecin';
export const ROLE_INFIRMIER = 'infirmier';
export const ROLE_SAGEFEMME = 'sagefemme';
export const ROLE_PHARMACIEN = 'pharmacien';

/** Liste des rôles dans l'ordre d'affichage, avec leur libellé. */
export const ROLES = [
  { value: ROLE_ADMIN, label: 'Gérant' },
  { value: ROLE_MEDECIN, label: 'Médecin' },
  { value: ROLE_INFIRMIER, label: 'Infirmier' },
  { value: ROLE_SAGEFEMME, label: 'Sage-femme' },
  { value: ROLE_PHARMACIEN, label: 'Pharmacien' },
];

/** Libellés indexés par valeur (usage: ROLES_LIBELLES[role]). */
export const ROLES_LIBELLES = Object.fromEntries(ROLES.map((r) => [r.value, r.label]));

/** Variantes de badge Bootstrap utilisées dans les tableaux de listing. */
export const ROLES_BADGE = {
  [ROLE_ADMIN]: 'primary',
  [ROLE_MEDECIN]: 'info',
  [ROLE_INFIRMIER]: 'success',
  [ROLE_SAGEFEMME]: 'warning',
  [ROLE_PHARMACIEN]: 'secondary',
};

/**
 * Anciens rôles -> rôle canonique.
 * Permet de continuer à afficher correctement les comptes créés avant la migration.
 */
export const ROLES_LEGACY = {
  admin: ROLE_ADMIN,
  gerant: ROLE_ADMIN,
  responsable: ROLE_ADMIN,
  directeur: ROLE_ADMIN,
  comptable: ROLE_ADMIN,
  medecin: ROLE_MEDECIN,
  docteur: ROLE_MEDECIN,
  infirmier: ROLE_INFIRMIER,
  infirmiere: ROLE_INFIRMIER,
  secretaire: ROLE_INFIRMIER,
  laborantin: ROLE_PHARMACIEN,
  sagefemme: ROLE_SAGEFEMME,
  sage_femme: ROLE_SAGEFEMME,
  'sage-femme': ROLE_SAGEFEMME,
  pharmacien: ROLE_PHARMACIEN,
};

/** Familles métier dérivées des rôles canoniques. */
export const ROLES_ADMIN = [ROLE_ADMIN];
export const ROLES_SOIGNANTS = [ROLE_MEDECIN, ROLE_INFIRMIER, ROLE_SAGEFEMME];
export const ROLES_PRESCRIPTEURS = [ROLE_MEDECIN, ROLE_SAGEFEMME];
export const ROLES_TOUS_SOIGNANTS = [ROLE_ADMIN, ROLE_MEDECIN, ROLE_INFIRMIER, ROLE_SAGEFEMME];
export const ROLES_TOUS_SOIGNANTS_PHARMACIE = [...ROLES_TOUS_SOIGNANTS, ROLE_PHARMACIEN];
export const ROLES_TOUS = [ROLE_ADMIN, ROLE_MEDECIN, ROLE_INFIRMIER, ROLE_SAGEFEMME, ROLE_PHARMACIEN];

/** Normalise un rôle (ancien ou canonique) vers un rôle canonique. */
export function normalizeRole(role) {
  if (!role) return null;
  // toLowerCase() gère les accents ("Médecin" -> "medecin"), contrairement
  // au equivalent PHP strtolower().
  const key = String(role).trim().toLowerCase();
  return ROLES_LEGACY[key] ?? (key in ROLES_LIBELLES ? key : null);
}

/** Libellé lisible d'un rôle. */
export function roleLabel(role) {
  const normalized = normalizeRole(role);
  if (normalized) return ROLES_LIBELLES[normalized];
  if (!role) return '';
  return String(role).charAt(0).toUpperCase() + String(role).slice(1);
}