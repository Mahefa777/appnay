<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinancialAuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class FinancialAuditController extends Controller
{
    /**
     * Liste des logs d'audit financier.
     */
    public function index(Request $request): JsonResponse
    {
        $query = FinancialAuditLog::with('user');

        if ($request->filled('action')) {
            $query->where('action', $request->get('action'));
        }

        if ($request->filled('auditable_type')) {
            $query->where('auditable_type', 'like', '%' . $request->get('auditable_type') . '%');
        }

        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->get('date'));
        }

        $logs = $query->orderBy('created_at', 'desc')->paginate($request->get('per_page', 25));

        return response()->json([
            'success' => true,
            'data' => $logs,
        ]);
    }
}
