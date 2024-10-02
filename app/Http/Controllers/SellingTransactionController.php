<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\SellingTransaction;

class SellingTransactionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/Operational/Transaction/ProductSelling/Index');
    }

    public function print()
    {
        return Inertia::render('Backsite/Operational/Transaction/ProductSelling/Print');
    }

    public function apiGetList()
    {
        return SellingTransaction::with([
            'user:id,name',
            'product_selling_transaction:product_id,selling_transaction_id,quantity',
            'product:id,name',
            'selling_session:id,name',
            'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
        ])->get();
    }
}
