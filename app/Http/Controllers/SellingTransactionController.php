<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\SellingTransaction;
use App\Exports\MonthlyReportExport;
use Maatwebsite\Excel\Facades\Excel;

class SellingTransactionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/Operational/Transaction/ProductSelling/Index');
    }

    public function export()
    {
        $month = 10;  // Default to October
        $year = 2024;  // Default to 2023
        return Excel::download(new MonthlyReportExport($month, $year), 'selling_transaction.xlsx');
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
