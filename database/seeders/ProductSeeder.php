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
        $product = [
            [
                'supplier_id' => 1,
                'category_id' => 2,
                'name' => 'Babi Kecap',
                'selling_price' => 40000,
                'initial_quantity' => 10,
                'stock_quantity' => 10,
                'barcode' => str_pad(rand(1000000, 9999999), 8, '0', STR_PAD_LEFT),
                'return_price' => 36000,
                'is_selling' => 1
            ],
        ];

        Product::insert($product);
    }
}
