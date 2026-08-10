<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\Patient;
use App\Models\Consultation;
use App\Models\Traitement;
use App\Models\Medicament;
use App\Models\Materiel;
use App\Models\RegistrePf;
use App\Models\RegistreCpnEcho;
use App\Models\Rdv;
use App\Models\Personnel;
use App\Models\Medicine;

class GlobalSearchController extends Controller
{
    /**
     * Global search across all modules
     */
    public function search(Request $request)
    {
        $q = trim($request->get('q', ''));
        if (strlen($q) < 2) {
            return response()->json(['success' => true, 'data' => [], 'total' => 0]);
        }

        $results = [];

        // Patients
        try {
            \App\Models\Patient::where('nom', 'LIKE', "%{$q}%")
                ->orWhere('prenom', 'LIKE', "%{$q}%")
                ->orWhere('phone', 'LIKE', "%{$q}%")
                ->limit(5)->get()
                ->each(fn($p) => $results[] = [
                    'id'       => $p->id,
                    'type'     => 'patient',
                    'label'    => trim(($p->prenom ?? '') . ' ' . ($p->nom ?? '')),
                    'sublabel' => $p->phone ?? '',
                    'url'      => '/patients',
                    'icon'     => 'user',
                ]);
        } catch (\Exception $e) {}

        // Consultations
        try {
            \App\Models\Consultation::where('nom', 'LIKE', "%{$q}%")
                ->orWhere('prenom', 'LIKE', "%{$q}%")
                ->orWhere('reason', 'LIKE', "%{$q}%")
                ->limit(5)->get()
                ->each(fn($c) => $results[] = [
                    'id'       => $c->id,
                    'type'     => 'consultation',
                    'label'    => trim(($c->prenom ?? '') . ' ' . ($c->nom ?? '')),
                    'sublabel' => $c->reason ?? '',
                    'url'      => '/consultations',
                    'icon'     => 'stethoscope',
                ]);
        } catch (\Exception $e) {}

        // Médicaments
        try {
            \App\Models\Medicine::where('nom', 'LIKE', "%{$q}%")
                ->limit(3)->get()
                ->each(fn($m) => $results[] = [
                    'id'       => $m->id,
                    'type'     => 'medicament',
                    'label'    => $m->nom,
                    'sublabel' => number_format($m->prix ?? 0, 0, ',', ' ') . ' Ar',
                    'url'      => '/medicaments',
                    'icon'     => 'package',
                ]);
        } catch (\Exception $e) {}

        // Registre PF
        try {
            \App\Models\RegistrePf::where('nom_et_prenom', 'LIKE', "%{$q}%")
                ->limit(3)->get()
                ->each(fn($r) => $results[] = [
                    'id'       => $r->id,
                    'type'     => 'registre_pf',
                    'label'    => $r->nom_et_prenom,
                    'sublabel' => 'Registre PF',
                    'url'      => '/registre-pf',
                    'icon'     => 'clipboard',
                ]);
        } catch (\Exception $e) {}

        // Traitements
        try {
            \App\Models\TraitementPatient::where('nom', 'LIKE', "%{$q}%")
                ->orWhere('prenom', 'LIKE', "%{$q}%")
                ->limit(3)->get()
                ->each(fn($t) => $results[] = [
                    'id'       => $t->id,
                    'type'     => 'traitement',
                    'label'    => trim(($t->prenom ?? '') . ' ' . ($t->nom ?? '')),
                    'sublabel' => 'Traitement',
                    'url'      => '/traitements',
                    'icon'     => 'pill',
                ]);
        } catch (\Exception $e) {}

        return response()->json([
            'success' => true,
            'data'    => $results,
            'total'   => count($results),
            'query'   => $q,
        ]);
    }
}
