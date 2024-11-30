<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductSellingTransactionPageController extends Controller
{
    public function index()
    {
        return Inertia::render('Frontsite/Operational/Transaction/ProductSelling/Index');
    }
}
