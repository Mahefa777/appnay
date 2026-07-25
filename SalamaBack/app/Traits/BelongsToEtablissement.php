<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait BelongsToEtablissement
{
    protected static function bootBelongsToEtablissement()
    {
        static::addGlobalScope('etablissement', function (Builder $builder) {
            $table = app(static::class)->getTable();

            // Si l'utilisateur est authentifié et possède un etablissement_id, on filtre.
            // Si c'est un super_admin (pas de etablissement_id ou etablissement_id null), on ne filtre pas par défaut, 
            // sauf s'il a passé un X-Etablissement-Id spécifique.
            if (auth()->check()) {
                $user = auth()->user();
                if (isset($user->etablissement_id)) {
                    $builder->where($table . '.etablissement_id', $user->etablissement_id);
                    return;
                }
            }

            // Fallback (pour les accès par token spécifique ou en mode admin)
            $etabId = request()->header('X-Etablissement-Id') ?? request()->header('X-Etablissement');
            if ($etabId) {
                $builder->where($table . '.etablissement_id', $etabId);
            }
        });

        static::creating(function ($model) {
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
