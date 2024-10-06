<?php

namespace App\Http\Controllers;
// Request

use Inertia\Inertia;
use Inertia\Response;
// Model
use App\Models\Product;
// Library
use Milon\Barcode\DNS1D;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use Milon\Barcode\Facades\DNS1DFacade;
use App\Http\Requests\ProductCreateRequest;
use App\Http\Requests\ProductUpdateRequest;
use App\Models\Supplier;

class ProductController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();

        $product = Product::with('product_category')->paginate(10);

        // Add the barcode to each product
        foreach ($product as $item) {
            $item->barcode_image = DNS1DFacade::getBarcodePNG($item->barcode, 'C93');
        }

        return Inertia::render('Backsite/MasterData/Product/Index', [
            'products' => $product,
        ]);
    }

    public function create()
    {
        $category = ProductCategory::all();
        $supplier = Supplier::all();

        return Inertia::render('Backsite/MasterData/Product/Create', [
            'categories' => $category,
            'suppliers' => $supplier
        ]);
    }

    public function store(ProductCreateRequest $request)
    {
        $validated = $request->validated();
        $barcode = $this->generateBarcodeNumber();

        Product::create([
            'category_id' => $validated['category_id'],
            'supplier_id' => $validated['supplier_id'],
            'name' => $validated['name'],
            'description' => $validated['description'],
            'selling_price' => $validated['selling_price'],
            'stock_quantity' => $validated['stock_quantity'],
            'return_price' => $validated['return_price'],
            'barcode' => $barcode,
        ]);
    }

    public function edit(Product $id)
    {
        $product = Product::with('product_category')->find($id->id);
        $category = ProductCategory::all();
        return Inertia::render('Backsite/MasterData/Product/Edit', [
            'product' => $product,
            'categories' => $category
        ]);
    }

    public function update(ProductUpdateRequest $request, Product $id)
    {
        // dd($request);
        $validated = $request->validated();
        $id->update([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'description' => $validated['description'],
            'selling_price' => $validated['selling_price'],
            'stock_quantity' => $validated['stock_quantity'],
            'return_price' => $validated['return_price'],
        ]);
    }

    public function delete(Product $id)
    {
        // dd($id);
        $id->forceDelete();
        return redirect()->back();
    }

    public function printSingleBarcode(Product $id)
    {
        // Get supplier and category relationship
        $id->load('supplier', 'product_category');

        $barcodes = (new DNS1D)->getBarcodePNG($id->barcode, 'ean13');

        // Return barcode as an image
        return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Single', [
            'product' => $id,
            'barcodes' => $barcodes
        ]);
    }

    public function printMultiBarcode(Request $request, Product $id)
    {
        $request->validate([
            'count' => 'required|integer|min:1',
        ]);

        // Get supplier and category relationship
        $id->load('supplier', 'product_category');

        $barcodes = [];

        // Generate barcode for the product (you can use product code or other identifiers)
        for ($i = 1; $i <= $request->count; $i++) {
            $barcodes[] = (new DNS1D)->getBarcodePNG($id->barcode, 'ean13');
        }

        return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
            'product' => $id,
            'barcodes' => $barcodes
        ]);
    }

    // Function here
    function generateBarcodeNumber($attempts = 0)
    {
        if ($attempts > 10) {  // Limit recursion depth
            throw new \Exception("Unable to generate unique barcode after 10 attempts. Please try again");
        }

        $number = random_int(1000000000000, 9999999999999);

        if ($this->barcodeNumberExists($number)) {
            return $this->generateBarcodeNumber($attempts + 1);
        }

        return $number;
    }

    function barcodeNumberExists($number)
    {
        return Product::where('barcode', $number)->exists();
    }

    // API
    public function apiGetList()
    {
        return Product::with(['supplier', 'product_category'])->get();
    }

    public function apiGetItem($barcode)
    {
        $product = Product::where('barcode', $barcode)->first();
        if ($product) {
            return response()->json($product);
        } else {
            return response()->json(['error' => 'Product not found'], 404);
        }
    }
}
