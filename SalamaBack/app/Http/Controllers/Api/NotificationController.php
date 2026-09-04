<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rdv;
use App\Models\Medicine;
use App\Models\Consultation;
use App\Models\RegistrePf;
use App\Models\RegistreCpnEcho;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class NotificationController extends Controller
{
    public function index(Request $request = null): JsonResponse
    {
        try {
            $notifications = [];
            $request = $request ?? request();

            // Obtenir l'utilisateur / établissement courant
            $user = auth()->user() ?? $request->user();
            $etabId = $user?->etablissement_id 
                ?? $request->header('X-Etablissement-Id') 
                ?? null;

            // ── Fonction helper pour formater l'heure ──
            $fmtHeure = function ($v): string {
                if (!$v) return '';
                if ($v instanceof Carbon) return $v->format('H:i');
                $s = (string) $v;
                if (strlen($s) >= 5) return substr($s, 0, 5);
                return $s;
            };

            $fmtDate = function ($v): string {
                if (!$v) return '';
                if ($v instanceof Carbon) return $v->toDateTimeString();
                return (string) $v;
            };

            // ── RDV aujourd'hui ──
            $rdvsToday = Rdv::with(['patient', 'utilisateur'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereDate('date_rdv', Carbon::today())
                ->whereNotIn('statut', ['annulé', 'effectué'])
                ->orderBy('heure_rdv')
                ->get();

            foreach ($rdvsToday as $rdv) {
                $notifications[] = [
                    'id' => 'rdv_today_' . $rdv->id,
                    'type' => 'rdv',
                    'titre' => 'RDV aujourd\'hui',
                    'message' => ($rdv->patient?->nom_complet ?? 'Patient') . ' à ' . $fmtHeure($rdv->heure_rdv),
                    'lien' => '/rdv',
                    'lien_texte' => 'Voir le RDV',
                    'priorite' => 'haute',
                    'date' => $fmtDate($rdv->date_rdv) . ' ' . $fmtHeure($rdv->heure_rdv),
                    'lu' => false,
                ];
            }

            // ── RDV à venir (demain) ──
            $rdvsBientot = Rdv::with(['patient', 'utilisateur'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereDate('date_rdv', Carbon::tomorrow())
                ->whereNotIn('statut', ['annulé', 'effectué'])
                ->orderBy('date_rdv')
                ->orderBy('heure_rdv')
                ->get();

            foreach ($rdvsBientot as $rdv) {
                $notifications[] = [
                    'id' => 'rdv_bientot_' . $rdv->id,
                    'type' => 'rdv',
                    'titre' => 'RDV à venir',
                    'message' => ($rdv->patient?->nom_complet ?? 'Patient') . ' le ' . ($rdv->date_rdv?->format('d/m') ?? '') . ' à ' . $fmtHeure($rdv->heure_rdv),
                    'lien' => '/rdv',
                    'lien_texte' => 'Voir le RDV',
                    'priorite' => 'moyenne',
                    'date' => $fmtDate($rdv->date_rdv),
                    'lu' => false,
                ];
            }

            // ── RDV en retard (date passée, non effectué, non annulé) ──
            $rdvsEnRetard = Rdv::with(['patient', 'utilisateur'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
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
                    'message' => ($rdv->patient?->nom_complet ?? 'Patient') . ' (' . ($rdv->date_rdv?->format('d/m') ?? '') . ')',
                    'lien' => '/rdv',
                    'lien_texte' => 'Traiter',
                    'priorite' => 'critique',
                    'date' => $fmtDate($rdv->date_rdv),
                    'lu' => false,
                ];
            }

            // ── Consultations impayées (non_paye) ──
            $impayees = Consultation::with('patient')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('statut_paiement', 'non_paye')
                ->whereDate('created_at', '>=', Carbon::today()->subDays(7))
                ->limit(10)
                ->get();

            foreach ($impayees as $c) {
                $nom = $c->patient?->nom_complet ?? trim(($c->nom ?? '') . ' ' . ($c->prenom ?? ''));
                $notifications[] = [
                    'id' => 'impaye_' . $c->id,
                    'type' => 'alerte',
                    'titre' => 'Consultation impayée',
                    'message' => ($nom ?: 'Patient') . ' — ' . number_format($c->montant ?? 0, 0, ',', ' ') . ' FCFA',
                    'lien' => '/consultations',
                    'lien_texte' => 'Voir',
                    'priorite' => 'haute',
                    'date' => $c->created_at?->toDateTimeString() ?? now()->toDateTimeString(),
                    'lu' => false,
                ];
            }

            // ── Stock faible ──
            $lowStock = Medicine::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where(function ($q) {
                    $q->where(function ($q2) {
                        $q2->where('quantite', '>', 0)
                            ->where(function ($q3) {
                                $q3->whereColumn('quantite', '<=', 'seuil_alerte');
                            });
                    })->orWhere(function ($q2) {
                        $q2->whereNull('quantite')
                            ->where('stock_quantity', '>', 0)
                            ->whereColumn('stock_quantity', '<=', 'min_stock_level');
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
                    'message' => ($med->nom ?: $med->name ?: 'Produit') . ' : ' . $stock . ' restant(s)',
                    'lien' => '/medicaments',
                    'lien_texte' => 'Voir le stock',
                    'priorite' => 'haute',
                    'date' => $med->updated_at?->toDateTimeString() ?? now()->toDateTimeString(),
                    'lu' => false,
                ];
            }

            // ── Stock épuisé ──
            $outOfStock = Medicine::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where(function ($q) {
                    $q->where('quantite', '<=', 0)
                      ->orWhere(function ($q2) {
                          $q2->whereNull('quantite')
                             ->where(function ($q3) {
                                 $q3->whereNull('stock_quantity')->orWhere('stock_quantity', '<=', 0);
                             });
                      });
                })
                ->limit(10)
                ->get();

            foreach ($outOfStock as $med) {
                $notifications[] = [
                    'id' => 'rupture_' . $med->id,
                    'type' => 'stock',
                    'titre' => 'Rupture de stock',
                    'message' => ($med->nom ?: $med->name ?: 'Produit') . ' est en rupture',
                    'lien' => '/medicaments',
                    'lien_texte' => 'Réapprovisionner',
                    'priorite' => 'critique',
                    'date' => $med->updated_at?->toDateTimeString() ?? now()->toDateTimeString(),
                    'lu' => false,
                ];
            }

            // ── Produits proches de l'expiration (30 jours) ──
            $now = now();
            $expiring = Medicine::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where(function ($q) use ($now) {
                    $q->where(function ($q2) use ($now) {
                        $q2->whereNotNull('date_expiration')
                           ->whereBetween('date_expiration', [$now, $now->copy()->addDays(30)]);
                    })->orWhere(function ($q2) use ($now) {
                        $q2->whereNull('date_expiration')
                           ->whereNotNull('expiry_date')
                           ->whereBetween('expiry_date', [$now, $now->copy()->addDays(30)]);
                    });
                })
                ->limit(10)
                ->get();

            foreach ($expiring as $med) {
                $exp = $med->date_expiration ?? $med->expiry_date;
                $notifications[] = [
                    'id' => 'expire_' . $med->id,
                    'type' => 'stock',
                    'titre' => 'Expiration proche',
                    'message' => ($med->nom ?: $med->name ?: 'Produit') . ' expire le ' . ($exp instanceof Carbon ? $exp->format('d/m/Y') : $exp),
                    'lien' => '/medicaments',
                    'lien_texte' => 'Voir le stock',
                    'priorite' => 'moyenne',
                    'date' => $exp instanceof Carbon ? $exp->toDateTimeString() : (string) $exp,
                    'lu' => false,
                ];
            }

            // ── RDV Pf à venir (7 jours) ──
            $pfRdv = RegistrePf::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereNotNull('rdv')
                ->whereBetween('rdv', [Carbon::today(), Carbon::today()->addDays(7)])
                ->orderBy('rdv')
                ->limit(10)
                ->get();

            foreach ($pfRdv as $r) {
                $notifications[] = [
                    'id' => 'pf_rdv_' . $r->id,
                    'type' => 'rdv',
                    'titre' => 'RDV PF',
                    'message' => ($r->nom_et_prenom ?? 'Patient') . ' le ' . ($r->rdv instanceof Carbon ? $r->rdv->format('d/m') : $r->rdv),
                    'lien' => '/registre-pf',
                    'lien_texte' => 'Voir',
                    'priorite' => 'moyenne',
                    'date' => $r->rdv instanceof Carbon ? $r->rdv->toDateTimeString() : (string) $r->rdv,
                    'lu' => false,
                ];
            }

            // ── RDV CPN ou Echo dans les 7 jours ──
            $cpnRdvProches = RegistreCpnEcho::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereNotNull('rdv_cpn')
                ->whereBetween('rdv_cpn', [Carbon::today(), Carbon::today()->addDays(7)])
                ->limit(10)
                ->get();

            foreach ($cpnRdvProches as $c) {
                $nom = trim(($c->nom ?? '') . ' ' . ($c->prenom ?? ''));
                $notifications[] = [
                    'id' => 'cpn_rdv_' . $c->id,
                    'type' => 'rdv',
                    'titre' => 'RDV CPN proche',
                    'message' => ($nom ?: 'Patiente') . ' le ' . ($c->rdv_cpn instanceof Carbon ? $c->rdv_cpn->format('d/m') : $c->rdv_cpn),
                    'lien' => '/registre-cpn-echo',
                    'lien_texte' => 'Voir',
                    'priorite' => 'basse',
                    'date' => $c->rdv_cpn instanceof Carbon ? $c->rdv_cpn->toDateTimeString() : (string) $c->rdv_cpn,
                    'lu' => false,
                ];
            }

            $echoRdvProches = RegistreCpnEcho::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereNotNull('rdv_echo')
                ->whereBetween('rdv_echo', [Carbon::today(), Carbon::today()->addDays(7)])
                ->limit(10)
                ->get();

            foreach ($echoRdvProches as $c) {
                $nom = trim(($c->nom ?? '') . ' ' . ($c->prenom ?? ''));
                $notifications[] = [
                    'id' => 'echo_rdv_' . $c->id,
                    'type' => 'rdv',
                    'titre' => 'RDV Écho proche',
                    'message' => ($nom ?: 'Patiente') . ' le ' . ($c->rdv_echo instanceof Carbon ? $c->rdv_echo->format('d/m') : $c->rdv_echo),
                    'lien' => '/registre-cpn-echo',
                    'lien_texte' => 'Voir',
                    'priorite' => 'basse',
                    'date' => $c->rdv_echo instanceof Carbon ? $c->rdv_echo->toDateTimeString() : (string) $c->rdv_echo,
                    'lu' => false,
                ];
            }

            // Charger les IDs des notifications déjà lues
            $readIds = \Illuminate\Support\Facades\Cache::get($this->getCacheKey(), []);

            // Marquer le statut lu
            foreach ($notifications as &$n) {
                $n['lu'] = in_array($n['id'], $readIds);
            }
            unset($n);

            // Trier par priorité puis par date (les plus récentes/hautes priorités d'abord)
            $ordrePriorite = ['critique' => 0, 'haute' => 1, 'moyenne' => 2, 'basse' => 3];

            usort($notifications, function ($a, $b) use ($ordrePriorite) {
                // Non lues en premier
                if ($a['lu'] !== $b['lu']) {
                    return $a['lu'] ? 1 : -1;
                }
                $pa = $ordrePriorite[$a['priorite']] ?? 99;
                $pb = $ordrePriorite[$b['priorite']] ?? 99;
                if ($pa !== $pb) return $pa - $pb;
                return strcmp((string)($b['date'] ?? ''), (string)($a['date'] ?? ''));
            });

            $nonLuesItems = array_filter($notifications, fn($n) => empty($n['lu']));
            $count = count($notifications);
            $nonLuesCount = count($nonLuesItems);
            $critique = count(array_filter($nonLuesItems, fn($n) => $n['priorite'] === 'critique'));
            $haute = count(array_filter($nonLuesItems, fn($n) => $n['priorite'] === 'haute'));

            return response()->json([
                'success' => true,
                'data' => [
                    'items' => array_slice($notifications, 0, 50),
                    'total' => $count,
                    'non_lues' => $nonLuesCount,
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

    private function getCacheKey(): string
    {
        $user = auth()->user() ?? request()->user();
        $userId = $user?->id ?? request()->header('X-Personnel-Id') ?? 'guest';
        $etabId = $user?->etablissement_id ?? request()->header('X-Etablissement-Id') ?? request()->header('X-Etablissement-Token') ?? 'default';
        return "read_notifs_{$etabId}_{$userId}";
    }

    public function markAsRead(string $id): JsonResponse
    {
        $key = $this->getCacheKey();
        $readIds = \Illuminate\Support\Facades\Cache::get($key, []);
        if (!in_array($id, $readIds)) {
            $readIds[] = $id;
            \Illuminate\Support\Facades\Cache::put($key, $readIds, now()->addDays(30));
        }

        return response()->json([
            'success' => true,
            'message' => 'Notification marquée comme lue',
        ]);
    }

    public function markAllAsRead(): JsonResponse
    {
        $key = $this->getCacheKey();
        
        // Obtenir toutes les notifications actuelles pour stocker leurs IDs
        $response = $this->index();
        $data = $response->getData(true);
        $items = $data['data']['items'] ?? [];
        $ids = array_map(fn($item) => $item['id'], $items);

        $existing = \Illuminate\Support\Facades\Cache::get($key, []);
        $allRead = array_values(array_unique(array_merge($existing, $ids)));

        \Illuminate\Support\Facades\Cache::put($key, $allRead, now()->addDays(30));

        return response()->json([
            'success' => true,
            'message' => 'Toutes les notifications ont été marquées comme lues',
        ]);
    }
}

