<?php

namespace Database\Seeders;

use App\Models\ProductCategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Minuman',
            ],
            [
                'name' => 'Makanan',
            ],
            [
                'name' => 'Snack'
            ],
            [
                'name' => 'Kue',
            ],
            [
                'name' => 'Nasi',
            ],
            [
                'name' => 'Lauk',
            ],
            [
                'name' => 'Dessert',
            ],
            [
                'name' => 'Sayuran',
            ],
            [
                'name' => 'Lain-lain',
            ]
        ];

        ProductCategory::insert($categories);
    }
}
