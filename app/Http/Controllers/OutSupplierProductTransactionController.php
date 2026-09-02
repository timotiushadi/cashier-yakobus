<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\OutSupplierProductTransaction;
use App\Http\Requests\OutSupplierProductTransactionCreateRequest;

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
            'payload' => $validated
        ]);

        if (empty($validated['products'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'No products provided'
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

            foreach ($validated['products'] as $productData) {
                $product = $products->get($productData['product_id']);

                OutSupplierProductTransaction::updateOrCreate(
                    [
                        'supplier_id' => $validated['supplier_id'],
                        'product_id'  => $productData['product_id'],
                        'return_date' => $today, // 🔒 UNIQUE constrain anchor
                    ],
                    [
                        'deposited_quantity'   => $product?->initial_quantity,
                        'selling_price'        => $product?->selling_price,
                        'sold_quantity'        => $productData['sold_quantity'],
                        'real_quantity'        => $productData['real_quantity'],
                        'differences_quantity' => $productData['differences_quantity'],
                        'sold_bruto'           => $productData['sold_bruto'],
                        'real_bruto'           => $productData['real_bruto'],
                        'differences_bruto'    => $productData['differences_bruto'],
                        'declaration'          => $productData['declaration'] ?? '-',
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'status'  => 'success',
                'message' => 'Data berhasil disimpan.'
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();

            Log::error('OutSupplierProductTransaction store failed', [
                'exception' => $e->getMessage(),
                'trace'     => $e->getTraceAsString(),
                'payload'   => $validated,
            ]);

            return response()->json([
                'status'  => 'error',
                'message' => 'Gagal menyimpan transaksi. Coba lagi nanti.'
            ], 500);
        }
    }

    // API
    public function apiGetList()
    {
        try {
            return response()->json([
                'status' => 'success',
                'data' => Supplier::where('year', now()->year)->with('product')->orderBy('no', 'asc')->get()
            ], 200);
        } catch (\Throwable $e) {
            \Log::error('apiGetList failed', [
                'exception' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve suppliers. Please try again later.'
            ], 500);
        }
    }

    public function apiGetRelatedProduct($id)
    {
        if (!is_numeric($id) || (int) $id <= 0) {
            return response()->json(['status' => 'error', 'message' => 'Invalid supplier id'], 400);
        }

        try {
            if (!Supplier::where('id', $id)->exists()) {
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
                'message' => 'Failed to retrieve today recap. Please try again later.'
            ], 500);
        }
    }
}
