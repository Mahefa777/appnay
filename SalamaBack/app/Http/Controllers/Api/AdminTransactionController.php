<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Consultation;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AdminTransactionController extends Controller
{
    public function index(Request $request)
    {
        $type = $request->get('type');
        $status = $request->get('status');
        $dateFrom = $request->get('date_from');
        $dateTo = $request->get('date_to');
        $perPage = $request->get('per_page', 20);

        // ── Isolation par établissement ──
        $personnel = auth()->user() ?? $request->user();
        $etabId = $personnel?->etablissement_id;

        $invoices = Invoice::with(['patient', 'payments'])
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->when($type && $type === 'invoice', function ($q) use ($status) {
                if ($status) $q->where('status', $status);
            })
            ->when($dateFrom, fn($q) => $q->whereDate('invoice_date', '>=', $dateFrom))
            ->when($dateTo, fn($q) => $q->whereDate('invoice_date', '<=', $dateTo))
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($inv) => [
                'id' => $inv->id,
                'type' => 'invoice',
                'reference' => $inv->invoice_number,
                'patient_nom' => $inv->patient?->nom_complet ?? 'N/A',
                'patient_id' => $inv->patient_id,
                'montant' => (float) $inv->total_amount,
                'montant_paye' => (float) $inv->paid_amount,
                'reste' => (float) ($inv->total_amount - $inv->paid_amount),
                'status' => $inv->status,
                'methode' => null,
                'date' => $inv->invoice_date?->format('Y-m-d H:i') ?? $inv->created_at->format('Y-m-d H:i'),
                'notes' => $inv->notes,
                'items' => $inv->items,
                'created_at' => $inv->created_at->format('Y-m-d H:i'),
                'payments_count' => $inv->payments->count(),
            ]);

        $payments = Payment::with(['invoice', 'invoice.patient', 'patient'])
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->when($type && $type === 'payment', function ($q) use ($status) {
                if ($status) $q->where('status', $status);
            })
            ->when($dateFrom, fn($q) => $q->whereDate('payment_date', '>=', $dateFrom))
            ->when($dateTo, fn($q) => $q->whereDate('payment_date', '<=', $dateTo))
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($p) => [
                'id' => $p->id,
                'type' => 'payment',
                'reference' => $p->transaction_reference ?? 'PAY-' . str_pad($p->id, 5, '0', STR_PAD_LEFT),
                'patient_nom' => $p->patient?->nom_complet ?? $p->invoice?->patient?->nom_complet ?? 'N/A',
                'patient_id' => $p->patient_id,
                'montant' => (float) $p->amount,
                'montant_paye' => null,
                'reste' => null,
                'status' => $p->status,
                'methode' => $p->payment_method,
                'date' => $p->payment_date?->format('Y-m-d H:i') ?? $p->created_at->format('Y-m-d H:i'),
                'notes' => $p->notes,
                'items' => null,
                'created_at' => $p->created_at->format('Y-m-d H:i'),
                'invoice_id' => $p->invoice_id,
                'invoice_number' => $p->invoice?->invoice_number,
            ]);

        $consultations = Consultation::with(['patient'])
            ->whereNotNull('montant')
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->when($type && $type === 'consultation', function ($q) use ($status) {
                if ($status) $q->where('statut_paiement', $status);
            })
            ->when($dateFrom, fn($q) => $q->whereDate('created_at', '>=', $dateFrom))
            ->when($dateTo, fn($q) => $q->whereDate('created_at', '<=', $dateTo))
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($c) => [
                'id' => $c->id,
                'type' => 'consultation',
                'reference' => 'CONS-' . str_pad($c->id, 5, '0', STR_PAD_LEFT),
                'patient_nom' => $c->patient?->nom_complet ?? $c->nom . ' ' . $c->prenom ?? 'N/A',
                'patient_id' => $c->patient_id,
                'montant' => (float) ($c->montant ?? 0),
                'montant_paye' => $c->statut_paiement === 'paye' ? (float) ($c->montant ?? 0) : 0,
                'reste' => $c->statut_paiement === 'paye' ? 0 : (float) ($c->montant ?? 0),
                'status' => $c->statut_paiement ?? 'pending',
                'methode' => null,
                'date' => $c->created_at->format('Y-m-d H:i'),
                'notes' => $c->motif ?? $c->reason,
                'items' => null,
                'created_at' => $c->created_at->format('Y-m-d H:i'),
            ]);


        $transactions = collect(array_merge($invoices->toArray(), $payments->toArray(), $consultations->toArray()))
            ->when($type, fn($col) => $col->where('type', $type))
            ->sortByDesc('date')
            ->values();

        $total = $transactions->count();
        $page = $request->get('page', 1);
        $offset = ($page - 1) * $perPage;
        $paginated = $transactions->slice($offset, $perPage)->values();

        return response()->json([
            'success' => true,
            'data' => $paginated,
            'pagination' => [
                'current_page' => (int) $page,
                'per_page' => (int) $perPage,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $perPage)),
            ],
        ]);
    }

    public function stats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = $period !== 'all' ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        // ── Isolation par établissement ──
        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $invoicesQuery      = Invoice::query()->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $paymentsQuery      = Payment::where('status', 'completed')->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $consultationsQuery = Consultation::whereNotNull('montant')->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        if ($dateFrom) {
            $invoicesQuery->whereDate('created_at', '>=', $dateFrom);
            $paymentsQuery->whereDate('created_at', '>=', $dateFrom);
            $consultationsQuery->whereDate('created_at', '>=', $dateFrom);
        }

        $invoices      = $invoicesQuery->get();
        $payments      = $paymentsQuery->get();
        $consultations = $consultationsQuery->get();

        $total_consultation_revenue = $consultations->where('statut_paiement', 'paye')->sum('montant');
        $total_invoice_revenue      = $payments->sum('amount');
        $total_revenue              = $total_consultation_revenue + $total_invoice_revenue;

        $consultation_stats = [
            'total'         => $consultations->count(),
            'paye'          => $consultations->where('statut_paiement', 'paye')->sum('montant'),
            'impaye'        => $consultations->where('statut_paiement', 'impaye')->sum('montant'),
            'pending'       => $consultations->where('statut_paiement', 'pending')->sum('montant'),
            'count_paye'    => $consultations->where('statut_paiement', 'paye')->count(),
            'count_impaye'  => $consultations->where('statut_paiement', 'impaye')->count(),
            'count_pending' => $consultations->where('statut_paiement', 'pending')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'total_revenue'        => round($total_revenue, 2),
                'consultation_revenue' => round($total_consultation_revenue, 2),
                'invoice_revenue'      => round($total_invoice_revenue, 2),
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
                'consultations'        => $consultation_stats,
            ],
        ]);
    }

    public function invoiceStats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = $period !== 'all' ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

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
        $dateFrom = $period !== 'all' ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $paymentsQuery = Payment::with(['invoice', 'patient'])->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));
        $monthlyQuery  = Payment::selectRaw('
                DATE_FORMAT(payment_date, "%Y-%m") as mois,
                COUNT(*) as total,
                SUM(amount) as montant
            ')
            ->where('status', 'completed')
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        if ($dateFrom) {
            $paymentsQuery->whereDate('payment_date', '>=', $dateFrom);
            $monthlyQuery->whereDate('payment_date', '>=', $dateFrom);
        }

        $payments  = $paymentsQuery->get();
        $completed = $payments->where('status', 'completed');

        $byMethod = $completed->groupBy('payment_method')->map(fn($items, $method) => [
            'method' => $method,
            'count'  => $items->count(),
            'total'  => round($items->sum('amount'), 2),
        ])->values();

        $monthly = $monthlyQuery->groupBy('mois')->orderBy('mois')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total'         => $payments->count(),
                'completed'     => $completed->count(),
                'failed'        => $payments->where('status', 'failed')->count(),
                'refunded'      => $payments->where('status', 'refunded')->count(),
                'montant_total' => round($completed->sum('amount'), 2),
                'par_methode'   => $byMethod,
                'mensuel'       => $monthly,
            ],
        ]);
    }

    public function invoiceDetail($id)
    {
        $invoice = Invoice::with(['patient', 'consultation', 'payments'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'patient' => $invoice->patient,
                'consultation' => $invoice->consultation,
                'invoice_date' => $invoice->invoice_date,
                'due_date' => $invoice->due_date,
                'total_amount' => (float) $invoice->total_amount,
                'paid_amount' => (float) $invoice->paid_amount,
                'remaining_amount' => (float) $invoice->remaining_amount,
                'status' => $invoice->status,
                'items' => $invoice->items,
                'notes' => $invoice->notes,
                'payments' => $invoice->payments->map(fn($p) => [
                    'id' => $p->id,
                    'amount' => (float) $p->amount,
                    'payment_date' => $p->payment_date,
                    'payment_method' => $p->payment_method,
                    'transaction_reference' => $p->transaction_reference,
                    'status' => $p->status,
                    'notes' => $p->notes,
                ]),
                'created_at' => $invoice->created_at,
            ],
        ]);
    }

    public function combinedStats(Request $request)
    {
        $period   = $request->get('period', 'all');
        $dateFrom = $period !== 'all' ? Carbon::now()->subDays((int)$period)->startOfDay() : null;

        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $consultationQuery = Consultation::selectRaw('
                DATE_FORMAT(created_at, "%Y-%m") as mois,
                SUM(CASE WHEN statut_paiement = "paye" THEN montant ELSE 0 END) as paye,
                SUM(CASE WHEN statut_paiement = "impaye" THEN montant ELSE 0 END) as impaye,
                SUM(montant) as total
            ')
            ->whereNotNull('montant')
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        $invoiceQuery = Invoice::selectRaw('
                DATE_FORMAT(invoice_date, "%Y-%m") as mois,
                COUNT(*) as factures,
                SUM(total_amount) as montant_facture,
                SUM(paid_amount) as montant_encaisse
            ')
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        $paymentMethodQuery = Payment::where('status', 'completed')
            ->selectRaw('payment_method, COUNT(*) as count, SUM(amount) as total')
            ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

        if ($dateFrom) {
            $consultationQuery->where('created_at', '>=', $dateFrom);
            $invoiceQuery->whereDate('invoice_date', '>=', $dateFrom);
            $paymentMethodQuery->whereDate('payment_date', '>=', $dateFrom);
        }

        $consultationRevenue = $consultationQuery->groupBy('mois')->orderBy('mois')->get();
        $invoiceRevenue      = $invoiceQuery->groupBy('mois')->orderBy('mois')->get();
        $paymentMethodStats  = $paymentMethodQuery->groupBy('payment_method')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'revenus_consultations'  => $consultationRevenue,
                'revenus_factures'       => $invoiceRevenue,
                'paiements_par_methode'  => $paymentMethodStats,
            ],
        ]);
    }
}
