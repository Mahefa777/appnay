<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait BelongsToEtablissement
{
    protected static function bootBelongsToEtablissement()
    {
        static::addGlobalScope('etablissement', function (Builder $builder) {
            $table = app(static::class)->getTable();

            // Vérifier si la colonne etablissement_id existe
            if (!\Illuminate\Support\Facades\Schema::hasColumn($table, 'etablissement_id')) {
                return;
            }

            $etablissementId = null;

            // Essayer d'abord depuis l'utilisateur authentifié (personnel)
            if (auth()->check()) {
                $user = auth()->user();
                if (isset($user->etablissement_id)) {
                    $etablissementId = $user->etablissement_id;
                }
            }

            // Sinon, essayer depuis le token d'établissement dans le header
            if (!$etablissementId) {
                $token = request()->header('X-Etablissement-Token') ?? request()->bearerToken();
                if ($token) {
                    $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                        ->where('is_active', true)
                        ->first();
                    if ($etablissement) {
                        $etablissementId = $etablissement->id;
                    }
                }
            }

            // Fallback (pour les accès par header spécifique)
            if (!$etablissementId) {
                $etabId = request()->header('X-Etablissement-Id') ?? request()->header('X-Etablissement');
                if ($etabId) {
                    $etablissementId = $etabId;
                }
            }

            // Appliquer le filtre si on a un etablissementId
            // Si aucun etablissementId n'est disponible, ne pas filtrer (pour les données existantes sans etablissement_id)
            if ($etablissementId) {
                $builder->where($table . '.etablissement_id', $etablissementId);
            }
        });

        static::creating(function ($model) {
            $table = $model->getTable();
            if (!\Illuminate\Support\Facades\Schema::hasColumn($table, 'etablissement_id')) {
                return;
            }
            if (empty($model->etablissement_id)) {
                if (auth()->check() && isset(auth()->user()->etablissement_id)) {
                    $model->etablissement_id = auth()->user()->etablissement_id;
                } else {
                    $etabId = request()->header('X-Etablissement-Id') ?? request()->header('X-Etablissement');
                    if ($etabId) {
                        $model->etablissement_id = $etabId;
                    }
                }
            }
        });
    }
}
