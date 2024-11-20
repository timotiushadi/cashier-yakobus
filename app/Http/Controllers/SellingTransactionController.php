<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\SellingTransaction;
use App\Exports\MonthlyReportExport;
use App\Models\SellingSession;
use Maatwebsite\Excel\Facades\Excel;

class SellingTransactionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/Operational/Transaction/ProductSelling/Index');
    }

    public function export(Request $request)
    {
        // dd($request);
        $month = $request->month;
        $year = $request->year;
        // Check if the input month and year are in the future
        $currentYear = Carbon::now()->year;
        $currentMonth = Carbon::now()->month;

        if ($year > $currentYear || ($year == $currentYear && $month > $currentMonth)) {
            return response()->json([
                'status' => 'error',
                'message' => 'You cannot generate a report for a future period.',
            ], 400);
        }
        return Excel::download(new MonthlyReportExport($month, $year), 'Rekap Hasil Penjualan Bulan ' . $month . ' Tahun ' . $year . '.xlsx');
    }

    public function destroy(SellingTransaction $id)
    {
        $id->forceDelete();
        return redirect()->back();
    }

    public function print(SellingTransaction $id)
    {
        $id->load([
            'user:id,name',
            'product_selling_transaction:product_id,selling_transaction_id,quantity',
            'product:id,name,selling_price',
            'selling_session:id,name',
            'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
        ]);

        return Inertia::render('Backsite/Operational/Transaction/ProductSelling/Print', [
            'transaction' => $id
        ]);
    }

    // API
    public function apiGetList()
    {
        return SellingTransaction::with([
            'user:id,name',
            'product_selling_transaction:product_id,selling_transaction_id,quantity',
            'product:id,name',
            'selling_session:id,name',
            'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
        ])->orderBy('created_at', 'desc')->get();
    }
}
