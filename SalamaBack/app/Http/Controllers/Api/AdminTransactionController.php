<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Api\DashboardController;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Consultation;
use App\Models\AnalyseRegistre;
use App\Models\Admission;
use App\Models\Prescription;
use App\Models\RegistrePf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class AdminTransactionController extends Controller
{
    public function index(Request $request)
    {
        $type     = $request->get('type');
        $status   = $request->get('status');
        $search   = $request->get('search');
        $dateFrom = $request->get('date_from');
        $dateTo   = $request->get('date_to');
        $perPage  = (int) $request->get('per_page', 20);

        // ── Isolation par etablissement ──
        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $items = collect();

        // 1. Factures (Invoices)
        if (!$type || $type === 'invoice') {
            $invoices = Invoice::with(['patient', 'payments'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->when($status, fn($q) => $q->where('status', $status))
                ->when($dateFrom, fn($q) => $q->whereDate('invoice_date', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('invoice_date', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn($inv) => [
                    'id'             => $inv->id,
                    'type'           => 'invoice',
                    'type_label'     => 'Facture',
                    'reference'      => $inv->invoice_number,
                    'patient_nom'    => $inv->patient?->nom_complet ?? 'N/A',
                    'patient_id'     => $inv->patient_id,
                    'montant'        => (float) $inv->total_amount,
                    'montant_paye'   => (float) $inv->paid_amount,
                    'reste'          => (float) max(0, $inv->total_amount - $inv->paid_amount),
                    'status'         => $inv->status,
                    'methode'        => null,
                    'date'           => $inv->invoice_date?->format('Y-m-d H:i') ?? $inv->created_at->format('Y-m-d H:i'),
                    'notes'          => $inv->notes,
                    'items'          => $inv->items,
                    'created_at'     => $inv->created_at->format('Y-m-d H:i'),
                    'payments_count' => $inv->payments?->count() ?? 0,
                ]);
            $items = $items->merge($invoices);
        }

        // 2. Paiements / Encaissements (Payments)
        if (!$type || $type === 'payment') {
            $payments = Payment::with(['invoice', 'invoice.patient', 'patient'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->when($status, fn($q) => $q->where('status', $status))
                ->when($dateFrom, fn($q) => $q->whereDate('payment_date', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('payment_date', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn($p) => [
                    'id'             => $p->id,
                    'type'           => 'payment',
                    'type_label'     => 'Paiement',
                    'reference'      => $p->transaction_reference ?? 'PAY-' . str_pad($p->id, 5, '0', STR_PAD_LEFT),
                    'patient_nom'    => $p->patient?->nom_complet ?? $p->invoice?->patient?->nom_complet ?? 'N/A',
                    'patient_id'     => $p->patient_id,
                    'montant'        => (float) $p->amount,
                    'montant_paye'   => (float) $p->amount,
                    'reste'          => 0,
                    'status'         => $p->status ?? 'completed',
                    'methode'        => $p->payment_method,
                    'date'           => $p->payment_date?->format('Y-m-d H:i') ?? $p->created_at->format('Y-m-d H:i'),
                    'notes'          => $p->notes,
                    'items'          => null,
                    'created_at'     => $p->created_at->format('Y-m-d H:i'),
                    'invoice_id'     => $p->invoice_id,
                    'invoice_number' => $p->invoice?->invoice_number,
                ]);
            $items = $items->merge($payments);
        }

        // 3. Consultations Medicales (Consultations)
        if (!$type || $type === 'consultation') {
            $consultations = Consultation::with(['patient'])
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->when($status, fn($q) => $q->where('statut_paiement', $status))
                ->when($dateFrom, fn($q) => $q->whereDate('created_at', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('created_at', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function($c) {
                    $montant = (float) ($c->montant ?? 0);
                    $isPaye  = ($c->statut_paiement === 'paye');
                    return [
                        'id'           => $c->id,
                        'type'         => 'consultation',
                        'type_label'   => 'Consultation',
                        'reference'    => 'CONS-' . str_pad($c->id, 5, '0', STR_PAD_LEFT),
                        'patient_nom'  => $c->patient?->nom_complet ?? trim(($c->nom ?? '') . ' ' . ($c->prenom ?? '')) ?: 'N/A',
                        'patient_id'   => $c->patient_id,
                        'montant'      => $montant,
                        'montant_paye' => $isPaye ? $montant : 0,
                        'reste'        => $isPaye ? 0 : $montant,
                        'status'       => $c->statut_paiement ?? 'pending',
                        'methode'      => null,
                        'date'         => $c->date ? (is_string($c->date) ? $c->date : $c->date->format('Y-m-d')) : $c->created_at->format('Y-m-d H:i'),
                        'notes'        => $c->motif ?? $c->diagnostic ?? $c->hdm,
                        'items'        => null,
                        'created_at'   => $c->created_at->format('Y-m-d H:i'),
                    ];
                });
            $items = $items->merge($consultations);
        }

        // 4. Analyses Medicales (Analyses Registre)
        if ((!$type || $type === 'analyse') && class_exists(AnalyseRegistre::class) && Schema::hasTable('analyses_registre')) {
            $analyses = AnalyseRegistre::with('examens')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->when($status, fn($q) => $q->where('statut_paiement', $status))
                ->when($dateFrom, fn($q) => $q->whereDate('date_analyse', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('date_analyse', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function($a) {
                    $montant = (float) ($a->montant ?? 0);
                    $isPaye  = ($a->statut_paiement === 'paye');
                    $examNames = $a->examens ? $a->examens->pluck('nom_examen')->filter()->join(', ') : '';
                    return [
                        'id'           => $a->id,
                        'type'         => 'analyse',
                        'type_label'   => 'Analyse',
                        'reference'    => 'ANA-' . str_pad($a->id, 5, '0', STR_PAD_LEFT),
                        'patient_nom'  => trim(($a->nom ?? '') . ' ' . ($a->prenom ?? '')) ?: 'N/A',
                        'patient_id'   => null,
                        'montant'      => $montant,
                        'montant_paye' => $isPaye ? $montant : 0,
                        'reste'        => $isPaye ? 0 : $montant,
                        'status'       => $a->statut_paiement ?? 'non_paye',
                        'methode'      => null,
                        'date'         => $a->date_analyse ? $a->date_analyse->format('Y-m-d') : $a->created_at->format('Y-m-d H:i'),
                        'notes'        => $examNames ?: ($a->type_analyse ?? 'Analyse medicale'),
                        'items'        => $a->examens,
                        'created_at'   => $a->created_at->format('Y-m-d H:i'),
                    ];
                });
            $items = $items->merge($analyses);
        }

        // 5. Hospitalisations & Admissions
        if ((!$type || $type === 'hospitalisation') && class_exists(Admission::class) && Schema::hasTable('admissions')) {
            $admissions = Admission::with(['patient', 'department'])
                ->when($etabId, fn($q) => $q->whereHas('patient', fn($pq) => $pq->where('etablissement_id', $etabId)))
                ->when($dateFrom, fn($q) => $q->whereDate('admission_date', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('admission_date', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn($h) => [
                    'id'           => $h->id,
                    'type'         => 'hospitalisation',
                    'type_label'   => 'Hospitalisation',
                    'reference'    => 'HOSP-' . str_pad($h->id, 5, '0', STR_PAD_LEFT),
                    'patient_nom'  => $h->patient?->nom_complet ?? 'N/A',
                    'patient_id'   => $h->patient_id,
                    'montant'      => 0,
                    'montant_paye' => 0,
                    'reste'        => 0,
                    'status'       => $h->status ?? 'pending',
                    'methode'      => null,
                    'date'         => $h->admission_date ? $h->admission_date->format('Y-m-d H:i') : $h->created_at->format('Y-m-d H:i'),
                    'notes'        => 'Chambre ' . ($h->room_number ?? '-') . ($h->reason ? ' - ' . $h->reason : ''),
                    'items'        => null,
                    'created_at'   => $h->created_at->format('Y-m-d H:i'),
                ]);
            $items = $items->merge($admissions);
        }

        // 6. Pharmacie & Ordonnances
        if ((!$type || $type === 'pharmacie') && class_exists(Prescription::class) && Schema::hasTable('prescriptions')) {
            $prescriptions = Prescription::with(['patient', 'doctor'])
                ->when($etabId, fn($q) => $q->whereHas('patient', fn($pq) => $pq->where('etablissement_id', $etabId)))
                ->when($dateFrom, fn($q) => $q->whereDate('prescription_date', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('prescription_date', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn($pr) => [
                    'id'           => $pr->id,
                    'type'         => 'pharmacie',
                    'type_label'   => 'Pharmacie',
                    'reference'    => 'ORD-' . str_pad($pr->id, 5, '0', STR_PAD_LEFT),
                    'patient_nom'  => $pr->patient?->nom_complet ?? 'N/A',
                    'patient_id'   => $pr->patient_id,
                    'montant'      => 0,
                    'montant_paye' => 0,
                    'reste'        => 0,
                    'status'       => $pr->status ?? 'completed',
                    'methode'      => null,
                    'date'         => $pr->prescription_date ? $pr->prescription_date->format('Y-m-d') : $pr->created_at->format('Y-m-d H:i'),
                    'notes'        => is_array($pr->medicines) ? count($pr->medicines) . ' medicament(s) prescrit(s)' : 'Ordonnance',
                    'items'        => $pr->medicines,
                    'created_at'   => $pr->created_at->format('Y-m-d H:i'),
                ]);
            $items = $items->merge($prescriptions);
        }

        // 7. Planning Familial (Registre PF)
        if ((!$type || $type === 'planning_familial') && class_exists(RegistrePf::class) && Schema::hasTable('registre_pf')) {
            $pfRecords = RegistrePf::query()
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->when($dateFrom, fn($q) => $q->whereDate('date_registre', '>=', $dateFrom))
                ->when($dateTo, fn($q) => $q->whereDate('date_registre', '<=', $dateTo))
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn($pf) => [
                    'id'           => $pf->id,
                    'type'         => 'planning_familial',
                    'type_label'   => 'Planning Familial',
                    'reference'    => 'PF-' . str_pad($pf->id, 5, '0', STR_PAD_LEFT),
                    'patient_nom'  => $pf->nom_et_prenom ?? 'N/A',
                    'patient_id'   => null,
                    'montant'      => 0,
                    'montant_paye' => 0,
                    'reste'        => 0,
                    'status'       => 'completed',
                    'methode'      => null,
                    'date'         => $pf->date_registre ? $pf->date_registre->format('Y-m-d') : $pf->created_at->format('Y-m-d H:i'),
                    'notes'        => $pf->produit_ddr ?? 'Planning Familial',
                    'items'        => null,
                    'created_at'   => $pf->created_at->format('Y-m-d H:i'),
                ]);
            $items = $items->merge($pfRecords);
        }

        // Filtre par recherche textuelle
        if ($search && trim($search) !== '') {
            $s = mb_strtolower(trim($search));
            $items = $items->filter(function($tx) use ($s) {
                return str_contains(mb_strtolower($tx['reference'] ?? ''), $s) ||
                       str_contains(mb_strtolower($tx['patient_nom'] ?? ''), $s) ||
                       str_contains(mb_strtolower($tx['notes'] ?? ''), $s) ||
                       str_contains(mb_strtolower($tx['type_label'] ?? ''), $s);
            });
        }

        // Tri par date decroissante
        $sorted = $items->sortByDesc('date')->values();

        $total     = $sorted->count();
        $page      = (int) $request->get('page', 1);
        $offset    = ($page - 1) * $perPage;
        $paginated = $sorted->slice($offset, $perPage)->values();

        return response()->json([
            'success'    => true,
            'data'       => $paginated,
            'pagination' => [
                'current_page' => $page,
                'per_page'     => $perPage,
                'total'        => $total,
                'last_page'    => max(1, (int) ceil($total / $perPage)),
            ],
        ]);
    }

    /** Mettre à jour le statut de paiement d'une transaction (consultation, analyse, facture, paiement) */
    public function updatePaymentStatus(Request $request, $id): JsonResponse
    {
        $request->validate([
            'type'  => 'required|in:consultation,analyse,invoice,payment',
            'statut'=> 'required|string',
        ]);

        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        try {
            switch ($request->type) {
                case 'consultation':
                    $model = Consultation::where('id', $id)
                        ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                        ->firstOrFail();
                    $model->update(['statut_paiement' => $request->statut]);
                    break;

                case 'analyse':
                    $model = AnalyseRegistre::where('id', $id)
                        ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                        ->firstOrFail();
                    $model->update(['statut_paiement' => $request->statut]);
                    break;

                case 'invoice':
                    $model = Invoice::where('id', $id)
                        ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                        ->firstOrFail();
                    $isPaye = in_array($request->statut, ['paye', 'paid', 'payee']);
                    if ($isPaye) {
                        $model->update([
                            'status'      => 'paid',
                            'paid_amount' => $model->total_amount,
                        ]);

                        // Enregistrer un paiement si aucun n'existe ou si non réglé
                        if ($model->payments()->count() === 0) {
                            Payment::create([
                                'etablissement_id'      => $model->etablissement_id,
                                'invoice_id'            => $model->id,
                                'patient_id'            => $model->patient_id,
                                'amount'                => $model->total_amount,
                                'payment_date'          => now(),
                                'payment_method'        => 'cash',
                                'transaction_reference' => 'PAY-' . date('Ymd') . '-' . str_pad($model->id, 5, '0', STR_PAD_LEFT),
                                'status'                => 'completed',
                                'notes'                 => 'Paiement direct marqué depuis Mouvements & Caisse',
                                'created_by'            => $personnel?->id,
                            ]);
                        }

                        // Mettre les billing items associés à 'paid'
                        $model->invoiceItems()->with('billingItem')->get()->each(function ($line) {
                            if ($line->billingItem) {
                                $line->billingItem->update(['status' => 'paid']);
                            }
                        });
                    } else {
                        $model->update([
                            'status'      => 'draft',
                            'paid_amount' => 0.00,
                        ]);
                        $model->invoiceItems()->with('billingItem')->get()->each(function ($line) {
                            if ($line->billingItem) {
                                $line->billingItem->update(['status' => 'invoiced']);
                            }
                        });
                    }
                    break;

                case 'payment':
                    $model = Payment::where('id', $id)
                        ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                        ->firstOrFail();
                    $model->update(['status' => $request->statut]);
                    break;
            }

            if (isset($etabId)) {
                DashboardController::purgerCache($etabId);
            }

            return response()->json([
                'success' => true,
                'message' => 'Statut de paiement mis à jour avec succès',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function stats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = ($period && $period !== 'all') ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        // ── Isolation par etablissement ──
        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $invoicesQuery      = Invoice::query()->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $paymentsQuery      = Payment::where('status', 'completed')->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $consultationsQuery = Consultation::query()->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $analysesQuery      = class_exists(AnalyseRegistre::class) && Schema::hasTable('analyses_registre')
                                ? AnalyseRegistre::query()->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                : null;

        if ($dateFrom) {
            $invoicesQuery->whereDate('created_at', '>=', $dateFrom);
            $paymentsQuery->whereDate('created_at', '>=', $dateFrom);
            $consultationsQuery->whereDate('created_at', '>=', $dateFrom);
            if ($analysesQuery) $analysesQuery->whereDate('created_at', '>=', $dateFrom);
        }

        $invoices      = $invoicesQuery->get();
        $payments      = $paymentsQuery->get();
        $consultations = $consultationsQuery->get();
        $analyses      = $analysesQuery ? $analysesQuery->get() : collect();

        $consultations_paye   = $consultations->where('statut_paiement', 'paye');
        $consultations_impaye = $consultations->where('statut_paiement', '!=', 'paye');

        $total_consultation_revenue = (float) $consultations_paye->sum('montant');
        $total_invoice_revenue      = (float) $payments->sum('amount');
        $total_analyse_revenue      = (float) $analyses->where('statut_paiement', 'paye')->sum('montant');
        $total_revenue              = $total_consultation_revenue + $total_invoice_revenue + $total_analyse_revenue;

        return response()->json([
            'success' => true,
            'data' => [
                'total_revenue'        => round($total_revenue, 2),
                'consultation_revenue' => round($total_consultation_revenue, 2),
                'invoice_revenue'      => round($total_invoice_revenue, 2),
                'analyse_revenue'      => round($total_analyse_revenue, 2),
                'consultations' => [
                    'count_total'   => $consultations->count(),
                    'count_paye'    => $consultations_paye->count(),
                    'paye'          => round($total_consultation_revenue, 2),
                    'count_impaye'  => $consultations_impaye->count(),
                    'impaye'        => round((float) $consultations_impaye->sum('montant'), 2),
                ],
                'total_invoices'       => $invoices->count(),
                'total_invoice_amount' => round($invoices->sum('total_amount'), 2),
                'paid_amount'          => round($invoices->sum('paid_amount'), 2),
                'pending_amount'       => round(max(0, $invoices->whereIn('status', ['draft', 'sent'])->sum('total_amount') - $invoices->whereIn('status', ['draft', 'sent'])->sum('paid_amount')), 2),
                'overdue_amount'       => round(max(0, $invoices->where('status', 'overdue')->sum('total_amount') - $invoices->where('status', 'overdue')->sum('paid_amount')), 2),
                'paid_invoices'        => $invoices->where('status', 'paid')->count(),
                'pending_invoices'     => $invoices->whereIn('status', ['draft', 'sent'])->count(),
                'overdue_invoices'     => $invoices->where('status', 'overdue')->count(),
                'cancelled_invoices'   => $invoices->where('status', 'cancelled')->count(),
                'total_payments'       => $payments->count(),
                'total_consultations'  => $consultations->count(),
                'total_analyses'       => $analyses->count(),
            ],
        ]);
    }

    public function invoiceStats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = ($period && $period !== 'all') ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $invoicesQuery = Invoice::with(['patient', 'payments'])->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $monthlyQuery  = Invoice::selectRaw('
                DATE_FORMAT(invoice_date, "%Y-%m") as mois,
                COUNT(*) as total,
                SUM(total_amount) as montant_total,
                SUM(paid_amount) as montant_paye
            ')->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        if ($dateFrom) {
            $invoicesQuery->whereDate('invoice_date', '>=', $dateFrom);
            $monthlyQuery->whereDate('invoice_date', '>=', $dateFrom);
        }

        $invoices = $invoicesQuery->get();
        $monthly  = $monthlyQuery->groupBy('mois')->orderBy('mois')->get();

        $aging = [
            '1_30'   => Invoice::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))->where('status', 'sent')->where('due_date', '>=', Carbon::now()->subDays(30))->sum('remaining_amount'),
            '31_60'  => Invoice::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))->where('status', 'sent')->where('due_date', '<', Carbon::now()->subDays(30))->where('due_date', '>=', Carbon::now()->subDays(60))->sum('remaining_amount'),
            '61_90'  => Invoice::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))->where('status', 'sent')->where('due_date', '<', Carbon::now()->subDays(60))->where('due_date', '>=', Carbon::now()->subDays(90))->sum('remaining_amount'),
            '90_plus'=> Invoice::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))->where('status', 'sent')->where('due_date', '<', Carbon::now()->subDays(90))->sum('remaining_amount'),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'total'           => $invoices->count(),
                'montant_total'   => round($invoices->sum('total_amount'), 2),
                'montant_paye'    => round($invoices->sum('paid_amount'), 2),
                'montant_restant' => round($invoices->sum('remaining_amount'), 2),
                'par_statut' => [
                    'draft'     => $invoices->where('status', 'draft')->count(),
                    'sent'      => $invoices->where('status', 'sent')->count(),
                    'paid'      => $invoices->where('status', 'paid')->count(),
                    'overdue'   => $invoices->where('status', 'overdue')->count(),
                    'cancelled' => $invoices->where('status', 'cancelled')->count(),
                ],
                'mensuel' => $monthly,
                'aging'   => $aging,
            ],
        ]);
    }

    public function paymentStats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = ($period && $period !== 'all') ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $paymentsQuery = Payment::with(['invoice', 'patient'])->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $monthlyQuery  = Payment::selectRaw('
                DATE_FORMAT(payment_date, "%Y-%m") as mois,
                COUNT(*) as total,
                SUM(amount) as montant_total
            ')->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        if ($dateFrom) {
            $paymentsQuery->whereDate('payment_date', '>=', $dateFrom);
            $monthlyQuery->whereDate('payment_date', '>=', $dateFrom);
        }

        $payments = $paymentsQuery->get();
        $monthly  = $monthlyQuery->groupBy('mois')->orderBy('mois')->get();

        $cashSum         = (float) $payments->where('payment_method', 'cash')->sum('amount');
        $creditCardSum   = (float) $payments->where('payment_method', 'credit_card')->sum('amount');
        $bankTransferSum = (float) $payments->where('payment_method', 'bank_transfer')->sum('amount');
        $insuranceSum    = (float) $payments->where('payment_method', 'insurance')->sum('amount');
        $mobileMoneySum  = (float) $payments->where('payment_method', 'mobile_money')->sum('amount');

        // Si aucun paiement enregistré via invoices/payments mais des consultations payées existent, imputer le montant aux espèces (cash)
        if ($payments->count() === 0) {
            $consultationsPaid = Consultation::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->when($dateFrom, fn($q) => $q->whereDate('created_at', '>=', $dateFrom))
                ->where('statut_paiement', 'paye')
                ->sum('montant');
            $cashSum += (float) $consultationsPaid;
        }

        $parMethodeMap = [
            'cash'          => round($cashSum, 2),
            'credit_card'   => round($creditCardSum, 2),
            'bank_transfer' => round($bankTransferSum, 2),
            'insurance'     => round($insuranceSum, 2),
            'mobile_money'  => round($mobileMoneySum, 2),
        ];

        $parMethodeList = [
            ['method' => 'cash', 'total' => round($cashSum, 2)],
            ['method' => 'credit_card', 'total' => round($creditCardSum, 2)],
            ['method' => 'bank_transfer', 'total' => round($bankTransferSum, 2)],
            ['method' => 'insurance', 'total' => round($insuranceSum, 2)],
            ['method' => 'mobile_money', 'total' => round($mobileMoneySum, 2)],
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'total'         => $payments->count(),
                'montant_total' => round(array_sum($parMethodeMap), 2),
                'par_methode'   => $parMethodeList,
                'par_methode_map' => $parMethodeMap,
                'mensuel' => $monthly,
            ],
        ]);
    }

    public function combinedStats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = ($period && $period !== 'all') ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        // Base stats
        $statsResponse = $this->stats($request);
        $baseData      = $statsResponse->getData(true)['data'] ?? [];

        // Breakdown mensuel des consultations (payé vs impayé)
        $monthlyConsultations = Consultation::selectRaw('
                DATE_FORMAT(created_at, "%Y-%m") as mois,
                SUM(CASE WHEN statut_paiement = "paye" THEN montant ELSE 0 END) as paye,
                SUM(CASE WHEN statut_paiement != "paye" THEN montant ELSE 0 END) as impaye,
                SUM(COALESCE(montant, 0)) as total
            ')
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->when($dateFrom, fn($q) => $q->whereDate('created_at', '>=', $dateFrom))
            ->groupBy('mois')
            ->orderBy('mois')
            ->get();

        $baseData['revenus_consultations'] = $monthlyConsultations;
        $baseData['revenus_mensuels']      = $monthlyConsultations;
        $baseData['revenus_par_service']   = [
            'consultations' => (float) ($baseData['consultation_revenue'] ?? 0),
            'analyses'      => (float) ($baseData['analyse_revenue'] ?? 0),
            'factures'      => (float) ($baseData['invoice_revenue'] ?? 0),
        ];

        return response()->json([
            'success' => true,
            'data'    => $baseData,
        ]);
    }

    public function invoiceDetail(int $id)
    {
        $personnel = auth()->user();
        $etabId    = $personnel?->etablissement_id;

        // `invoiceItems` est chargé explicitement : les factures produites par
        // InvoiceService écrivent leurs lignes dans `invoice_items` et laissent
        // la colonne JSON `items` à null. Sans ce eager loading, l'écran de
        // détail et l'export PDF/Word afficheraient une facture sans lignes.
        $invoice = Invoice::with(['patient', 'payments', 'consultation', 'invoiceItems'])
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->find($id);

        if (!$invoice) {
            return response()->json(['success' => false, 'message' => 'Facture non trouvee'], 404);
        }

        return response()->json(['success' => true, 'data' => $invoice]);
    }
}