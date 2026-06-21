<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rdv;
use App\Models\Medicine;
use App\Models\RegistrePf;
use App\Models\RegistreCpnEcho;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class NotificationController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $notifications = [];

            // ── RDV aujourd'hui ──
            $rdvsToday = Rdv::with(['patient', 'utilisateur'])
                ->whereDate('date_rdv', Carbon::today())
                ->where('statut', '!=', 'annulé')
                ->where('statut', '!=', 'effectué')
                ->orderBy('heure_rdv')
                ->get();

            foreach ($rdvsToday as $rdv) {
                $notifications[] = [
                    'id' => 'rdv_today_' . $rdv->id,
                    'type' => 'rdv',
                    'titre' => 'RDV aujourd\'hui',
                    'message' => $rdv->patient?->nom_complet . ' à ' . substr($rdv->heure_rdv, 0, 5),
                    'lien' => '/rdv',
                    'lien_texte' => 'Voir le RDV',
                    'priorite' => 'haute',
                    'date' => $rdv->date_rdv . ' ' . $rdv->heure_rdv,
                    'lu' => false,
                ];
            }

            // ── RDV à venir (prochaines 24h, non aujourd'hui) ──
            $rdvsBientot = Rdv::with(['patient', 'utilisateur'])
                ->whereBetween('date_rdv', [Carbon::today()->addDay(), Carbon::today()->addDay()])
                ->where('statut', '!=', 'annulé')
                ->where('statut', '!=', 'effectué')
                ->orderBy('date_rdv')
                ->orderBy('heure_rdv')
                ->get();

            foreach ($rdvsBientot as $rdv) {
                $notifications[] = [
                    'id' => 'rdv_bientot_' . $rdv->id,
                    'type' => 'rdv',
                    'titre' => 'RDV à venir',
                    'message' => $rdv->patient?->nom_complet . ' le ' . $rdv->date_rdv->format('d/m') . ' à ' . substr($rdv->heure_rdv, 0, 5),
                    'lien' => '/rdv',
                    'lien_texte' => 'Voir le RDV',
                    'priorite' => 'moyenne',
                    'date' => $rdv->date_rdv . ' ' . $rdv->heure_rdv,
                    'lu' => false,
                ];
            }

            // ── RDV en retard (date passée, non effectué, non annulé) ──
            $rdvsEnRetard = Rdv::with(['patient', 'utilisateur'])
                ->whereDate('date_rdv', '<', Carbon::today())
                ->where('statut', 'planifié')
                ->orderBy('date_rdv', 'desc')
                ->limit(10)
                ->get();

            foreach ($rdvsEnRetard as $rdv) {
                $notifications[] = [
                    'id' => 'rdv_retard_' . $rdv->id,
                    'type' => 'alerte',
                    'titre' => 'RDV en retard',
                    'message' => $rdv->patient?->nom_complet . ' (' . $rdv->date_rdv->format('d/m') . ')',
                    'lien' => '/rdv',
                    'lien_texte' => 'Traiter',
                    'priorite' => 'critique',
                    'date' => $rdv->date_rdv . ' ' . $rdv->heure_rdv,
                    'lu' => false,
                ];
            }

            // ── Stock faible ──
            $lowStock = Medicine::where(function ($q) {
                    $q->whereRaw('COALESCE(quantite, stock_quantity, 0) > 0')
                      ->where(function ($q2) {
                          $q2->whereRaw('quantite <= seuil_alerte')
                              ->orWhereRaw('stock_quantity <= min_stock_level');
                      });
                })
                ->limit(10)
                ->get();

            foreach ($lowStock as $med) {
                $stock = $med->quantite ?? $med->stock_quantity ?? 0;
                $notifications[] = [
                    'id' => 'stock_' . $med->id,
                    'type' => 'stock',
                    'titre' => 'Stock faible',
                    'message' => $med->nom . ' : ' . $stock . ' restant(s)',
                    'lien' => '/medicines',
                    'lien_texte' => 'Voir le stock',
                    'priorite' => 'haute',
                    'date' => $med->updated_at?->toDateTimeString() ?? now(),
                    'lu' => false,
                ];
            }

            // ── Stock épuisé ──
            $outOfStock = Medicine::where(function ($q) {
                    $q->whereRaw('COALESCE(quantite, stock_quantity, 0) = 0')
                      ->orWhereNull('quantite')
                      ->whereNull('stock_quantity');
                })
                ->limit(10)
                ->get();

            foreach ($outOfStock as $med) {
                $notifications[] = [
                    'id' => 'rupture_' . $med->id,
                    'type' => 'stock',
                    'titre' => 'Rupture de stock',
                    'message' => $med->nom . ' est en rupture',
                    'lien' => '/medicines',
                    'lien_texte' => 'Réapprovisionner',
                    'priorite' => 'critique',
                    'date' => $med->updated_at?->toDateTimeString() ?? now(),
                    'lu' => false,
                ];
            }

            // ── Produits proches de l'expiration (30 jours) ──
            $expiring = Medicine::where(function ($q) {
                    $q->whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)]);
                })
                ->limit(10)
                ->get();

            foreach ($expiring as $med) {
                $exp = $med->date_expiration ?? $med->expiry_date;
                $notifications[] = [
                    'id' => 'expire_' . $med->id,
                    'type' => 'stock',
                    'titre' => 'Expiration proche',
                    'message' => $med->nom . ' expire le ' . Carbon::parse($exp)->format('d/m/Y'),
                    'lien' => '/medicines',
                    'lien_texte' => 'Voir le stock',
                    'priorite' => 'moyenne',
                    'date' => $exp?->toDateTimeString() ?? now(),
                    'lu' => false,
                ];
            }

            // Trier par priorité puis par date (les plus récentes/hautes priorités d'abord)
            $ordrePriorite = ['critique' => 0, 'haute' => 1, 'moyenne' => 2, 'basse' => 3];

            usort($notifications, function ($a, $b) use ($ordrePriorite) {
                $pa = $ordrePriorite[$a['priorite']] ?? 99;
                $pb = $ordrePriorite[$b['priorite']] ?? 99;
                if ($pa !== $pb) return $pa - $pb;
                return strcmp($b['date'] ?? '', $a['date'] ?? '');
            });

            $count = count($notifications);
            $critique = count(array_filter($notifications, fn($n) => $n['priorite'] === 'critique'));
            $haute = count(array_filter($notifications, fn($n) => $n['priorite'] === 'haute'));

            return response()->json([
                'success' => true,
                'data' => [
                    'items' => array_slice($notifications, 0, 50),
                    'total' => $count,
                    'non_lues' => $count,
                    'critiques' => $critique,
                    'hautes' => $haute,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage(),
                'data' => ['items' => [], 'total' => 0, 'non_lues' => 0, 'critiques' => 0, 'hautes' => 0]
            ], 500);
        }
    }
}
