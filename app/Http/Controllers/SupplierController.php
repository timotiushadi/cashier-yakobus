<?php

namespace App\Http\Controllers;

use App\Http\Requests\SupplierProductUpdateRequest;
use Inertia\Inertia;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use App\Http\Requests\SupplierUpdateRequest;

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
        $id->load('product');
        $id->product->makeHidden(['barcode', 'created_at', 'updated_at']);
        $categories = ProductCategory::all();
        return Inertia::render('Backsite/MasterData/Supplier/Edit', [
            'supplier' => $id,
            'categories' => $categories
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

    public function updateSupplierProduct(SupplierProductUpdateRequest $request, Product $id)
    {
        $validated = $request->validated();
        // Loop through each product and update them individually
        foreach ($validated['products'] as $productData) {
            // Find the product by ID
            $product = Product::find($productData['id']);

            if ($product) {
                // Update the product fields
                $product->update([
                    'name' => $productData['name'],
                    'category_id' => $productData['category_id'],
                    'selling_price' => $productData['selling_price'],
                    'stock_quantity' => $productData['stock_quantity'],
                    'initial_quantity' => $productData['stock_quantity'],
                    'return_price' => $productData['return_price'],
                    'is_selling' => $productData['is_selling'],
                ]);
            } else {
                // Handle the case if the product is not found (optional)
                return response()->json([
                    'message' => "Product with ID {$productData['id']} not found."
                ], 404);
            }
        }

        // Return success response
        return response()->json([
            'message' => 'Products updated successfully.'
        ], 200);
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
