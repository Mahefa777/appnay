<?php

namespace App\Support;

/**
 * Source de vérité unique des rôles de l'application.
 *
 * Les rôles canoniques sont au nombre de 5 :
 *   - admin      : gérant de l'établissement
 *   - medecin    : médecin
 *   - infirmier  : infirmier(ère)
 *   - sagefemme  : sage-femme / maïeuticienne
 *   - pharmacien : pharmacien(ne)
 *
 * Toute l'application (backend + frontend) doit utiliser cette liste.
 */
class Roles
{
    /** Rôle de gestion de l'établissement */
    public const ADMIN = 'admin';

    public const MEDECIN = 'medecin';

    public const INFIRMIER = 'infirmier';

    public const SAGEFEMME = 'sagefemme';

    public const PHARMACIEN = 'pharmacien';

    /**
     * Libellés affichables, indexés par valeur de rôle.
     *
     * @var array<string, string>
     */
    public const LIBELLES = [
        self::ADMIN      => 'Gérant',
        self::MEDECIN    => 'Médecin',
        self::INFIRMIER  => 'Infirmier',
        self::SAGEFEMME  => 'Sage-femme',
        self::PHARMACIEN => 'Pharmacien',
    ];

    /**
     * Rôles regroupés par famille métier (utilisés par le hook `usePermissions`
     * côté front). Toute modification impacte l'affichage des modules
     * dans la navigation.
     *
     * @var array<string, array<int, string>>
     */
    public const GROUPES = [
        // Personnel soignant : consultations, traitements, soins
        'soignant'   => [self::MEDECIN, self::INFIRMIER, self::SAGEFEMME],
        // Personnel autorisé à prescrire / valider des actes médicaux
        'prescripteur' => [self::MEDECIN, self::SAGEFEMME],
        // Personnel autorisé à gérer les produits de pharmacie
        'pharmacie'  => [self::PHARMACIEN],
    ];

    /**
     * Mapping des anciens rôles vers les rôles canoniques.
     * Utilisé par la migration de données et la normalisation côté API.
     *
     * @var array<string, string>
     */
    public const LEGACY = [
        'admin'        => self::ADMIN,
        'gerant'       => self::ADMIN,
        'responsable'  => self::ADMIN,
        'directeur'    => self::ADMIN,
        'comptable'    => self::ADMIN,
        'medecin'      => self::MEDECIN,
        'docteur'      => self::MEDECIN,
        'infirmier'    => self::INFIRMIER,
        'infirmiere'   => self::INFIRMIER,
        'secretaire'   => self::INFIRMIER,
        'laborantin'   => self::PHARMACIEN,
        'sagefemme'    => self::SAGEFEMME,
        'sage_femme'   => self::SAGEFEMME,
        'sage-femme'   => self::SAGEFEMME,
        'pharmacien'   => self::PHARMACIEN,
    ];

    /** @return array<int, string> Liste des rôles canoniques dans l'ordre d'affichage */
    public static function values(): array
    {
        return array_keys(self::LIBELLES);
    }

    /** @return string Liste des rôles canoniques séparés par des virgules (usage dans les règles Laravel `in:`) */
    public static function validationRule(): string
    {
        return implode(',', self::values());
    }

    public static function isValid(?string $role): bool
    {
        return $role !== null && array_key_exists($role, self::LIBELLES);
    }

    /** Libellé lisible d'un rôle (retourne le rôle brut s'il est inconnu). */
    public static function libelle(?string $role): string
    {
        if ($role === null) {
            return '';
        }

        return self::LIBELLES[$role] ?? ucfirst(str_replace('_', ' ', $role));
    }

    /**
     * Normalise un rôle (ancien ou nouveau) vers un rôle canonique.
     * Retourne null si le rôle n'est pas reconnu.
     */
    public static function normalize(?string $role): ?string
    {
        if ($role === null) {
            return null;
        }

        // mb_strtolower est requis : "Médecin" ne se normalise pas avec strtolower().
        $role = function_exists('mb_strtolower')
            ? mb_strtolower(trim($role), 'UTF-8')
            : strtolower(trim($role));

        return self::LEGACY[$role] ?? (self::isValid($role) ? $role : null);
    }

    /** Vrai si le rôle appartient au groupe métier donné. */
    public static function inGroup(string $role, string $groupe): bool
    {
        return in_array($role, self::GROUPES[$groupe] ?? [], true);
    }

    /** Rôles d'une catégorie (utilisable pour le `in:` Laravel ou le filtrage). */
    public static function group(string $groupe): array
    {
        return self::GROUPES[$groupe] ?? [];
    }
}