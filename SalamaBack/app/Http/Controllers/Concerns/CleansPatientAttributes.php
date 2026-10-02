<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\Request;

/**
 * Prépare les attributs transmis par les formulaires de soin (consultation,
 * traitement, analyse) avant leur écriture en base — que ce soit sur la fiche
 * du patient (`patients`) ou sur l'enregistrement de soin lui-même
 * (`consultations`, `traitements_patients`, `traitement_signes_vitaux`,
 * `analyses_registre`).
 *
 * Les colonnes numériques (int / decimal) reçoivent parfois des saisies libres
 * ("1,20 g/L" pour la glycémie, "normale"...). Tenter d'enregistrer ces valeurs
 * fait échouer toute la requête (SQLSTATE[HY000] 1366) et annule donc soit la
 * synchronisation de la fiche patient, soit la création du soin lui-même : on
 * écarte simplement la valeur non exploitable.
 *
 * Exception : la glycémie, seule constante de ces listes à subir ce traitement
 * sans perte. La colonne est bien un DECIMAL, mais la saisie métier porte une
 * unité (« 1,20 g/L ») : la valeur est ramenée à son nombre (1.2) au lieu d'être
 * effacée. Les autres constantes gardent le comportement historique (valeur
 * non convertible ignorée, valeur déjà enregistrée conservée).
 *
 * La tension n'est PAS concernée : `consultations.tension` comme
 * `patients.tension` sont des VARCHAR(50) destinés à conserver la saisie du
 * praticien au format « 12/8 ». La traiter comme un nombre la réduirait
 * systématiquement à null (et « 12/8 » ne rentrerait de toute façon pas dans
 * une colonne décimale).
 *
 * Les séparateurs décimaux français ("38,5") et les séparateurs de milliers
 * ("15 000") sont en revanche acceptés et convertis.
 */
trait CleansPatientAttributes
{
    /**
     * Colonnes numériques (int / decimal) de la table `patients`.
     *
     * `tension` en est absente : c'est un VARCHAR(50) (« 12/8 »).
     */
    protected array $patientNumericColumns = [
        'age',
        'poids',
        'taille',
        'temperature',
        'spo2',
        'fc',
        'glycemie',
    ];

    /**
     * Nettoie un jeu d'attributs patient :
     *  - retire les valeurs null (et vides si $dropEmpty) ;
     *  - retire les valeurs non numériques destinées à une colonne numérique.
     *
     * Les valeurs écartées sont simplement ignorées : la valeur déjà présente
     * sur la fiche du patient est conservée.
     */
    protected function cleanPatientAttributes(array $attributes, bool $dropEmpty = true): array
    {
        $clean = [];

        foreach ($attributes as $column => $value) {
            if ($value === null) {
                continue;
            }

            if ($dropEmpty && is_string($value) && trim($value) === '') {
                continue;
            }

            if (in_array($column, $this->patientNumericColumns, true)) {
                // La glycémie est un DECIMAL mais se saisit avec son unité
                // (« 1,20 g/L ») : on garde le nombre, sinon la saisie est
                // simplement perdue.
                if ($column === 'glycemie') {
                    $glycemie = $this->numericOrNull($value, true);

                    if ($glycemie === null) {
                        continue;
                    }

                    $value = (float) $glycemie;
                } else {
                    $number = $this->numericOrNull($value, $column === 'age');

                    // Valeur libre ("12/8", "normale" ...) : on ignore la saisie et
                    // on conserve la valeur déjà enregistrée sur la fiche patient.
                    if ($number === null) {
                        continue;
                    }

                    if ($column === 'age') {
                        // Colonne « int unsigned » : un âge négatif n'a pas de sens.
                        if ($number < 0) {
                            continue;
                        }

                        $number = (int) $number;
                    }

                    $value = $number;
                }
            }

            $clean[$column] = $value;
        }

        return $clean;
    }

    /**
     * Colonnes numériques (int / decimal) des tables de soin.
     *
     * La tension est un texte partout : `ta` VARCHAR(255) dans
     * `traitements_patients` / `traitement_signes_vitaux`, `tension`
     * VARCHAR(50) dans `consultations` — elle n'est donc jamais nettoyée.
     */
    protected array $careNumericColumns = [
        'age',
        'poids',
        'taille',
        'temperature',
        'spo2',
        'fc',
        'glycemie',
        'montant',
    ];

    /**
     * Convertit une saisie libre en nombre : "38,5" => 38.5, "15 000" => 15000,
     * 70 => 70. Renvoie null quand la valeur n'est pas exploitable dans une
     * colonne numérique ("12/8", "normale", "1,20 g/L", "" ...).
     *
     * @param bool $extractLeadingNumber autorise "12 ans" => 12 (âge) ou
     *                                      "1,20 g/L" => 1.2 (glycémie)
     */
    protected function numericOrNull(mixed $value, bool $extractLeadingNumber = false): int|float|null
    {
        if (is_int($value) || is_float($value)) {
            return $value;
        }

        if (!is_string($value)) {
            return null;
        }

        // Séparateurs de milliers (espace, espace insécable, espace fine) puis
        // séparateur décimal français.
        $normalized = str_replace(["\u{00A0}", "\u{202F}", ' ', "\t"], '', trim($value));
        $normalized = str_replace(',', '.', $normalized);

        if (is_numeric($normalized)) {
            return str_contains($normalized, '.') ? (float) $normalized : (int) $normalized;
        }

        if ($extractLeadingNumber && preg_match('/^-?\d{1,4}(\.\d+)?/', $normalized, $matches) === 1) {
            return str_contains($matches[0], '.') ? (float) $matches[0] : (int) $matches[0];
        }

        return null;
    }

    /**
     * Normalise les colonnes numériques d'un jeu d'attributs destiné à une
     * table de soin (consultation, traitement, analyse) avant son écriture.
     *
     * Une saisie libre est ramenée à null (colonne laissée vide) plutôt que de
     * faire échouer l'insertion / la mise à jour — et donc d'annuler, au passage,
     * la synchronisation de la fiche patient liée à la même transaction.
     *
     * @param array|null $numericColumns colonnes à contrôler (défaut : celles des tables de soin)
     */
    protected function normalizeNumericAttributes(array $attributes, ?array $numericColumns = null): array
    {
        foreach ($numericColumns ?? $this->careNumericColumns as $column) {
            if (!array_key_exists($column, $attributes)) {
                continue;
            }

            $value = $attributes[$column];

            if (is_string($value) && trim($value) === '') {
                $attributes[$column] = null;

                continue;
            }

            if ($column === 'glycemie') {
                // Colonne DECIMAL : la saisie métier porte une unité
                // (« 1,20 g/L ») qu'on conserve sous forme numérique.
                $glycemie = $this->numericOrNull($value, true);
                $attributes[$column] = $glycemie === null ? null : (float) $glycemie;

                continue;
            }

            $number = $this->numericOrNull($value, $column === 'age');

            if ($column === 'age') {
                // Colonne « int unsigned » : un âge négatif ferait échouer l'écriture.
                $attributes[$column] = $number === null || $number < 0 ? null : (int) $number;

                continue;
            }

            $attributes[$column] = $number;
        }

        return $attributes;
    }

    /**
     * Convertit dans la requête les saisies numériques « à la française »
     * ("38,5", "15 000", "1 500,50") afin qu'elles soient acceptées par les
     * règles de validation `numeric` / `integer`, puis enregistrées telles
     * quelles dans les colonnes décimales.
     *
     * Réservé aux colonnes validées comme numériques : une colonne texte
     * (`ta`, `tension` des consultations, `glycemie`...) doit conserver la
     * saisie libre du praticien ("12/8", "1,20 g/L" ...).
     *
     * @param array<int, string> $fields champs numériques du payload
     */
    protected function normalizeNumericRequestInput(Request $request, array $fields): void
    {
        $converted = [];

        foreach ($fields as $field) {
            if (!$request->has($field)) {
                continue;
            }

            $value = $request->input($field);

            // Les valeurs déjà numériques (70, "70", "38.5") ne sont pas touchées.
            if (!is_string($value) || is_numeric($value)) {
                continue;
            }

            $number = $this->numericOrNull($value);

            if ($number !== null) {
                $converted[$field] = $number;
            }
        }

        if ($converted !== []) {
            $request->merge($converted);
        }
    }
}
