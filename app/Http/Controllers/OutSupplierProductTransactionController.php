<?php

namespace App\Http\Controllers;

use App\Http\Requests\OutSupplierProductTransactionCreateRequest;
use App\Models\OutSupplierProductTransaction;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\SupplierLock;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class OutSupplierProductTransactionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/Operational/Report/OutSupplierProduct/Index');
    }

    public function input()
    {
        return Inertia::render('Frontsite/Operational/Transaction/OutSupplierProduct/Index');
    }

    public function store(OutSupplierProductTransactionCreateRequest $request)
    {
        $validated = $request->validated();

        Log::info('OutSupplierProductTransaction store payload', [
            'payload' => $validated,
        ]);

        if (empty($validated['products'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'No products provided',
            ], 422);
        }

        try {
            DB::beginTransaction();

            $today = now()->toDateString();

            // Snapshot source, read server-side rather than taken from the
            // payload (issue #83). Stock resets to 0 every week and prices
            // change between periods, so these numbers are unrecoverable once
            // the cycle closes - they have to be frozen onto the row now.
            // `withTrashed` because the validator's `exists:product,id` accepts
            // soft-deleted products; without it a return for a just-deleted
            // product would silently snapshot nulls.
            $products = Product::withTrashed()
                ->whereIn('id', array_column($validated['products'], 'product_id'))
                ->get()
                ->keyBy('id');

            // The charity cut is read off the supplier here rather than trusted
            // from the payload: it decides how much money leaves the account.
            $charityRate = (int) (Supplier::withTrashed()
                ->find($validated['supplier_id'])?->charity_rate ?? 0);

            foreach ($validated['products'] as $productData) {
                $product = $products->get($productData['product_id']);

                $deposited = (int) ($product?->initial_quantity ?? 0);
                $systemRemainder = (int) ($product?->stock_quantity ?? 0);
                $realRemainder = (int) $productData['real_quantity'];

                $lanes = $this->calculateMoneyLanes(
                    deposited: $deposited,
                    systemRemainder: $systemRemainder,
                    realRemainder: $realRemainder,
                    price: (float) ($product?->selling_price ?? 0),
                    charityRate: $charityRate,
                );

                // Derived here, not read from the payload, so the stored
                // quantities can never disagree with the stored money.
                $soldQuantity = $deposited - $systemRemainder;
                $differencesQuantity = $realRemainder - $systemRemainder;

                OutSupplierProductTransaction::updateOrCreate(
                    [
                        'supplier_id' => $validated['supplier_id'],
                        'product_id' => $productData['product_id'],
                        'return_date' => $today, // 🔒 UNIQUE constrain anchor
                    ],
                    [
                        'deposited_quantity' => $product?->initial_quantity,
                        'selling_price' => $product?->selling_price,
                        'sold_quantity' => max($soldQuantity, 0),
                        'real_quantity' => $realRemainder,
                        'differences_quantity' => $differencesQuantity,
                        'recorded_gross' => $lanes['recorded_gross'],
                        'real_gross' => $lanes['real_gross'],
                        'vendor_payable' => $lanes['vendor_payable'],
                        'variance_amount' => $lanes['variance_amount'],
                        'declaration' => match (true) {
                            $differencesQuantity < 0 => 'KURANG',
                            $differencesQuantity > 0 => 'LEBIH',
                            default => 'SAMA',
                        },
                    ]
                );
            }

            DB::commit();

            // Promote the vendor's counting lock to submitted (issue #87).
            // The goods have physically left the display case; from this
            // point on any sale of this vendor's products would be selling
            // something that no longer exists in the store.
            // Best-effort: a missing or already-submitted lock does not fail
            // the request — the return row is already saved.
            try {
                $lock = SupplierLock::findActive((int) $validated['supplier_id']);
                if ($lock && $lock->status === SupplierLock::STATUS_COUNTING) {
                    $lock->update(['status' => SupplierLock::STATUS_SUBMITTED]);
                }
            } catch (\Throwable $lockErr) {
                Log::warning('Could not promote supplier lock to submitted', [
                    'supplier_id' => $validated['supplier_id'],
                    'error' => $lockErr->getMessage(),
                ]);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Data berhasil disimpan.',
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();

            Log::error('OutSupplierProductTransaction store failed', [
                'exception' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'payload' => $validated,
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menyimpan transaksi. Coba lagi nanti.',
            ], 500);
        }
    }

    /**
     * The three money lanes of one returned product (issue #84).
     *
     * These are deliberately three separate numbers rather than one total.
     * The old code paid the vendor on the SYSTEM basis, so every item that
     * vanished without being rung up came out of the vendor's transfer. The
     * rule is the opposite: the cafe absorbs the variance, and the vendor is
     * paid in full for everything that left the display case.
     *
     *   real_gross      what the vendor's goods are worth: everything gone
     *                   from the shelf, counted by hand with the vendor.
     *   vendor_payable  real_gross minus the charity cut - the transfer.
     *   recorded_gross  what the till actually took: only the rung-up sales.
     *   variance_amount real remainder minus system remainder, in money.
     *                   Negative = stock missing with no sale behind it (the
     *                   cafe is short); positive = surplus. BOTH carry value;
     *                   the old code priced only the negative side.
     *
     * Computed from server-read numbers, never from the payload, because
     * these are the figures the payout and the audit rest on.
     */
    private function calculateMoneyLanes(
        int $deposited,
        int $systemRemainder,
        int $realRemainder,
        float $price,
        int $charityRate
    ): array {
        $realGross = ($deposited - $realRemainder) * $price;

        return [
            'real_gross' => $realGross,
            'vendor_payable' => $realGross * (1 - $charityRate / 100),
            'recorded_gross' => ($deposited - $systemRemainder) * $price,
            'variance_amount' => ($realRemainder - $systemRemainder) * $price,
        ];
    }

    // API
    public function apiGetList()
    {
        try {
            // Which suppliers actually sold something today (for the "Jualan
            // Hari Ini" filter). Deliberately NOT derived from
            // Product.initial_quantity/stock_quantity - those only reset when
            // that vendor's Setor Barang runs today, so a vendor who deposited
            // yesterday and hasn't re-deposited yet would show stale leftover
            // numbers. The till's own ProductSellingTransaction rows are the
            // only source that's actually scoped to today.
            $soldTodaySupplierIds = Product::whereHas(
                'product_selling_transaction.selling_transaction',
                fn ($q) => $q->whereDate('created_at', today()),
            )->pluck('supplier_id')->unique()->values();

            return response()->json([
                'status' => 'success',
                // Only products currently flagged is_selling (issue #106): a
                // vendor's counting list should reflect what's actually being
                // sold today, not every product ever supplied - one that's
                // already reverted to zero stock or manually deactivated has
                // nothing left to reconcile. This is a one-shot snapshot at
                // page load (no live refetch mid-session), so a product a
                // petugas is already counting stays visible for that session
                // even if another session flips its is_selling afterward.
                'data' => Supplier::where('year', now()->year)
                    ->with(['product' => fn ($q) => $q->where('is_selling', true)])
                    ->orderBy('no', 'asc')
                    ->get(),
                'sold_today_supplier_ids' => $soldTodaySupplierIds,
            ], 200);
        } catch (\Throwable $e) {
            \Log::error('apiGetList failed', [
                'exception' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve suppliers. Please try again later.',
            ], 500);
        }
    }

    public function apiGetRelatedProduct($id)
    {
        if (! is_numeric($id) || (int) $id <= 0) {
            return response()->json(['status' => 'error', 'message' => 'Invalid supplier id'], 400);
        }

        try {
            if (! Supplier::where('id', $id)->exists()) {
                return response()->json(['status' => 'error', 'message' => 'Supplier not found'], 404);
            }

            $products = Product::where('supplier_id', $id)->get();

            return response()->json(['status' => 'success', 'data' => $products], 200);
        } catch (\Throwable $e) {
            \Log::error('apiGetRelatedProduct failed', [
                'supplier_id' => $id,
                'exception' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json(['status' => 'error', 'message' => 'Failed to retrieve products. Please try again later.'], 500);
        }
    }

    public function apiGetTodayRecap()
    {
        try {
            $data = OutSupplierProductTransaction::whereDate('created_at', today())
                ->with(['supplier', 'product'])
                ->get();

            return response()->json(['status' => 'success', 'data' => $data], 200);
        } catch (\Throwable $e) {
            \Log::error('apiGetTodayRecap failed', [
                'exception' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve today recap. Please try again later.',
            ], 500);
        }
    }
}
