<?php

namespace App\Http\Controllers;

use App\Http\Requests\SupplierUpdateRequest;
use Inertia\Inertia;
use App\Models\Supplier;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/MasterData/Supplier/Index');
    }

    public function create()
    {
        return Inertia::render('Backsite/MasterData/Supplier/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|unique:supplier,name',
            'contact' => 'required|unique:supplier,contact',
            'address' => 'required',
            'is_special' => 'required|boolean'
        ], [
            'name.unique' => 'Name already taken',
            'contact.unique' => 'Contact has been taken',
        ]);

        Supplier::create([
            'name' => $validated['name'],
            'contact' => $validated['contact'],
            'address' => $validated['address'],
            'is_special' => $validated['is_special'],
        ]);
    }

    public function edit(Supplier $id)
    {
        return Inertia::render('Backsite/MasterData/Supplier/Edit', [
            'supplier' => $id
        ]);
    }

    public function update(SupplierUpdateRequest $request, Supplier $id)
    {
        $validated = $request->validated();

        $id->update([
            'name' => $validated['name'],
            'contact' => $validated['contact'],
            'address' => $validated['address'],
            'charity_rate' => $validated['charity_rate'],
            'bca_account_number' => $validated['bca_account_number'],
            'bca_account_name' => $validated['bca_account_name'],
        ]);
    }

    public function delete(Supplier $id)
    {
        $id->forceDelete();
    }

    // API
    public function apiGetList()
    {
        // dd(Supplier::all());
        return Supplier::all();
    }
}
