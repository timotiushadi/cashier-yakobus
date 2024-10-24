<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Product::factory()->count(50)->create();
        $product = [
            [
                'supplier_id' => 1,
                'category_id' => 2,
                'name' => 'Babi Kecap',
                'description' => 'tes',
                'selling_price' => 40000,
                'initial_quantity' => 10,
                'stock_quantity' => 10,
                'barcode' => 4856248562123,
                'return_price' => 36000,
                'is_selling' => 1
            ],
            [
                'supplier_id' => 1,
                'category_id' => 1,
                'name' => 'Jus Mangga',
                'description' => 'tes',
                'selling_price' => 15000,
                'initial_quantity' => 10,
                'stock_quantity' => 10,
                'barcode' => 4856248562125,
                'return_price' => 13500,
                'is_selling' => 1
            ],
            [
                'supplier_id' => 2,
                'category_id' => 1,
                'name' => 'Bubur Ayam',
                'description' => 'tes',
                'selling_price' => 20000,
                'initial_quantity' => 10,
                'stock_quantity' => 10,
                'barcode' => 4856248562127,
                'return_price' => 18000,
                'is_selling' => 1
            ],
            [
                'supplier_id' => 3,
                'category_id' => 1,
                'name' => 'Es Cincau',
                'description' => 'tes',
                'selling_price' => 15000,
                'initial_quantity' => 10,
                'stock_quantity' => 10,
                'barcode' => 4856248562129,
                'return_price' => 13500,
                'is_selling' => 1
            ],
        ];

        Product::insert($product);
    }
}
