<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use App\Models\SupplierLock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Manages per-vendor counting locks (issue #87).
 *
 * Routes (all under /api/out/lock):
 *   GET    /status/{supplier_id}   — lock status for one supplier today
 *   GET    /today                  — all locked suppliers today (for the Out page)
 *   POST   /lock/{supplier_id}     — acquire a counting lock
 *   POST   /submit/{supplier_id}   — promote counting → submitted
 *   DELETE /unlock/{supplier_id}   — admin force-unlock (counting only)
 */
class SupplierLockController extends Controller
{
    /**
     * Lock status for one supplier on today's cycle.
     *
     * Returns the lock row if one exists, or null. The Out page polls this
     * to keep its UI in sync without a full page reload.
     */
    public function status(int $supplierId): \Illuminate\Http\JsonResponse
    {
        $lock = SupplierLock::findActive($supplierId);

        return response()->json([
            'status' => 'success',
            'data' => $lock,
        ]);
    }

    /**
     * All locks for today — used by the Out page on mount to restore the
     * lock map from DB instead of an empty useState.
     */
    public function today(): \Illuminate\Http\JsonResponse
    {
        $locks = SupplierLock::whereDate('lock_date', today())
            ->get(['supplier_id', 'status', 'locked_by'])
            ->keyBy('supplier_id');

        return response()->json([
            'status' => 'success',
            'data' => $locks,
        ]);
    }

    /**
     * Acquire a counting lock for a supplier.
     *
     * Fails with 409 if the supplier is already locked today, whether by
     * this user or another. The UNIQUE constraint on (supplier_id, lock_date)
     * is the final safeguard against races — this check is the early
     * application-level rejection with a human-readable message.
     */
    public function lock(Request $request, int $supplierId): \Illuminate\Http\JsonResponse
    {
        $supplier = Supplier::find($supplierId);
        if (! $supplier) {
            return response()->json(['status' => 'error', 'message' => 'Vendor tidak ditemukan.'], 404);
        }

        $existing = SupplierLock::findActive($supplierId);
        if ($existing) {
            $who = $existing->user?->name ?? 'Seseorang';
            $verb = $existing->status === SupplierLock::STATUS_SUBMITTED ? 'sudah disubmit' : 'sedang dihitung';

            return response()->json([
                'status' => 'error',
                'message' => "Vendor {$supplier->no} ({$supplier->name}) {$verb} oleh {$who}.",
                'lock' => $existing,
            ], 409);
        }

        try {
            $lock = SupplierLock::create([
                'supplier_id' => $supplierId,
                'lock_date' => today(),
                'status' => SupplierLock::STATUS_COUNTING,
                'locked_by' => $request->user()?->id,
            ]);

            Log::info('Supplier lock acquired', [
                'supplier_id' => $supplierId,
                'locked_by' => $request->user()?->id,
            ]);

            return response()->json(['status' => 'success', 'data' => $lock], 201);
        } catch (\Illuminate\Database\UniqueConstraintViolationException) {
            // Race: two requests got past the findActive check simultaneously.
            $lock = SupplierLock::findActive($supplierId);

            return response()->json([
                'status' => 'error',
                'message' => "Vendor {$supplier->no} ({$supplier->name}) baru saja dikunci oleh pengguna lain.",
                'lock' => $lock,
            ], 409);
        }
    }

    /**
     * Promote a counting lock to submitted after the return row is saved.
     *
     * Called by OutSupplierProductTransactionController::store() internally,
     * and also exposed as an API endpoint so the frontend can call it if the
     * backend promotion ever needs to be retried without a full resubmit.
     */
    public function submit(Request $request, int $supplierId): \Illuminate\Http\JsonResponse
    {
        $lock = SupplierLock::findActive($supplierId);

        if (! $lock) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak ada kunci aktif untuk vendor ini hari ini.',
            ], 404);
        }

        if ($lock->status === SupplierLock::STATUS_SUBMITTED) {
            // Idempotent: already submitted is fine.
            return response()->json(['status' => 'success', 'data' => $lock]);
        }

        $lock->update(['status' => SupplierLock::STATUS_SUBMITTED]);

        Log::info('Supplier lock promoted to submitted', [
            'supplier_id' => $supplierId,
            'lock_id' => $lock->id,
        ]);

        return response()->json(['status' => 'success', 'data' => $lock]);
    }

    /**
     * Force-unlock a supplier that is stuck in counting status.
     *
     * Admin-only (gated by can:supplier_lock_force_unlock in routes).
     * Submitted locks cannot be force-unlocked: if the return row is saved,
     * the vendor's goods are physically gone from the display case and sales
     * must stay blocked.
     */
    public function unlock(int $supplierId): \Illuminate\Http\JsonResponse
    {
        $lock = SupplierLock::findActive($supplierId);

        if (! $lock) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak ada kunci aktif untuk vendor ini hari ini.',
            ], 404);
        }

        if ($lock->status === SupplierLock::STATUS_SUBMITTED) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kunci sudah disubmit, tidak bisa dibuka paksa. Barang vendor sudah dibawa pulang.',
            ], 422);
        }

        $lock->delete();

        Log::info('Supplier lock force-unlocked by admin', ['supplier_id' => $supplierId]);

        return response()->json(['status' => 'success', 'message' => 'Kunci berhasil dibuka.']);
    }
}
