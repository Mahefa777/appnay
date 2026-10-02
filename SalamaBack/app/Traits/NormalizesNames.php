<?php

namespace App\Traits;

/**
 * Normalise les champs de nom de personne avant enregistrement.
 *
 * Convention appliquée (identique à celle déjà utilisée par StaffController,
 * PersonnelAuthController et PersonnelManagerController) :
 *   - nom     -> MAJUSCULES        (ex: "andrian"  -> "ANDRIAN")
 *   - prenom  -> Capitales         (ex: "mahefa"   -> "Mahefa")
 *
 * Les fonctions mb_* sont utilisées pour rester correct avec les accents :
 * ucfirst("élise") ne retourne pas "Élise" car « é » occupe 2 octets.
 *
 * Les modèles déclarent les champs concernés via $nameFields :
 *   protected $nameFields = ['nom' => 'upper', 'prenom' => 'title'];
 */
trait NormalizesNames
{
    /**
     * Champs à normaliser et le mode associé.
     * Format : ['nom' => 'upper'|'title'|'keep', ...]
     *
     * @return array<string, string>
     */
    protected function nameFields(): array
    {
        return property_exists($this, 'nameFields') ? $this->nameFields : [];
    }

    protected static function bootNormalizesNames(): void
    {
        static::saving(function ($model) {
            foreach ($model->nameFields() as $field => $mode) {
                if (! $model->isDirty($field)) {
                    continue;
                }

                $value = $model->getAttribute($field);
                if (! is_string($value) || trim($value) === '') {
                    continue;
                }

                // Compacte les espaces multiples puis applique la casse voulue
                $clean = preg_replace('/\s+/u', ' ', trim($value));

                $model->setAttribute($field, match ($mode) {
                    'upper' => mb_strtoupper($clean, 'UTF-8'),
                    'title' => mb_convert_case($clean, MB_CASE_TITLE, 'UTF-8'),
                    default => $clean,
                });
            }
        });
    }
}
