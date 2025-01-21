<?php

namespace Database\Seeders;

use App\Models\FutureProduct;
use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class FutureProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $csvFile = fopen(base_path('public/DATA_STIKER_BARCODE.csv'), 'r');

        // Skip the header row
        fgetcsv($csvFile);

        while (($row = fgetcsv($csvFile, 1000, ';')) !== FALSE) {
            // Map category to ID
            $categoryMap = [
                'MINUMAN' => 1,
                'MAKANAN' => 2,
                'SNACK' => 3,
                'KUE' => 4,
                'NASI' => 5,
                'LAUK' => 6,
                'DESSERT' => 7,
                'SAYURAN' => 8,
                'LAIN-LAIN' => 9,
            ];

            // 1 = Minuman, 2 = Snack, 3 = Kue, 4 = Nasi, 5 = Lauk, 6 = Buah, 7 = Tas, 8 = lain-lain

            $category = isset($categoryMap[$row[3]]) ? $categoryMap[$row[3]] : null;

            // Log if category is null
            if (is_null($category)) {
                \Log::warning('Category not found for product: ' . trim($row[2]) . ' with raw category: ' . trim($row[3]));
                continue; // Skip this entry if category is not found
            }

            Product::insert([
                'supplier_id' => (int)$row[0], // from column supplier_id
                'category_id' => $category, // mapped category
                'name' => trim($row[2]), // from column menu
                'barcode_quota' => (int)$row[4], // from column barcode_quota
                'selling_price' => (int)$row[6], // from column selling_price
                'initial_quantity' => 0,
                'stock_quantity' => 0,
                'barcode' => trim($row[5]), // from column barcode
                'return_price' => (int)$row[7], // from column return_price
            ]);
        }

        fclose($csvFile);
    }
}
