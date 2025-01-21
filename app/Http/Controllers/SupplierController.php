<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Product;
use App\Models\Supplier;
use Milon\Barcode\DNS1D;
use Illuminate\Http\Request;
use App\Models\FutureProduct;
use App\Models\FutureSupplier;
use App\Models\ProductCategory;
use Illuminate\Support\Facades\Log;
use App\Http\Requests\SupplierUpdateRequest;
use App\Http\Requests\SupplierProductUpdateRequest;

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
                    'barcode_quota' => $productData['barcode_quota'],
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

    public function printAllProductBarcode()
    {
        // Fetch suppliers with their products
        // $suppliers = Supplier::with(['product'])->whereNotIn('id', [72, 73])->get();
        // $suppliers = Supplier::where('id', 73)->with(['product'])->get();
        $suppliers = Supplier::where('id', 60)
            ->with(['product' => function ($query) {
                $query->whereIn('id', [185, 186]);
            }])
            ->get();

        // dd($suppliers->tojson());

        // $totalProducts = Product::whereNotIn('supplier_id', [72, 73])->count();
        $totalProducts = Product::where('supplier_id', 73)->count();

        $barcodes = [];

        foreach ($suppliers as $supplier) {
            foreach ($supplier->product as $product) {
                // Iterate for the total count of `barcode_quota`
                for ($i = 0; $i < $product->barcode_quota; $i++) {
                    $barcodes[$supplier->id][] = [
                        'supplier' => $supplier->name,
                        'product' => $product->name,
                        'barcode' => $product->barcode,
                        'barcode_image' => (new DNS1D)->getBarcodePNG($product->barcode, 'C128'), // Assuming this is a valid barcode
                        'selling_price' => $product->selling_price,
                        'id' => $product->id,
                    ];
                }
            }
        }

        return Inertia::render('Backsite/MasterData/Supplier/All', [
            'supplier' => $suppliers,
            'barcodes' => $barcodes,
            'total_products' => $totalProducts
        ]);
    }


    public function printAllSupplierProductBarcode(Supplier $id)
    {
        $id->load('product');

        // dd($id);

        $barcodes = [];

        // Loop through each product and generate barcodes based on the product's quantity
        foreach ($id->product as $product) {
            // Generate barcode images for each quantity of the product
            for ($i = 0; $i < $product->stock_quantity; $i++) {
                $barcodes[] = [
                    'product_name' => $product->name,
                    'product_price' => $product->selling_price,
                    'barcode_image' => (new DNS1D)->getBarcodePNG($product->barcode, 'C128'),
                    'barcode_number' => $product->barcode,
                ];
            }
        };

        // dd($barcodes);

        // Render the view with the barcodes for each product
        return Inertia::render('Backsite/MasterData/Supplier/Multi', [
            'supplier' => $id,
            'barcodes' => $barcodes
        ]);
    }

    // API
    public function apiGetList()
    {
        // dd(Supplier::all());
        return Supplier::all();
    }
}
