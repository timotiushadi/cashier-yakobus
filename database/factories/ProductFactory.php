<?php

namespace Database\Factories;

use App\Models\ProductCategory;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'supplier_id' => Supplier::inRandomOrder()->first()->id,
            'category_id' => ProductCategory::inRandomOrder()->first()->id,
            'name' => fake()->randomElement(['Kue Lapis', 'Babi Kecap', 'Jus Mangga', 'Nasi Kuning']),
            'description' => fake()->text(100),
            'selling_price' => fake()->numberBetween(1, 100),
            'initial_quantity' => fake()->numberBetween(1, 20),
            'stock_quantity' => fake()->numberBetween(1, 20),
            'barcode' => fake()->ean13(),
            'return_price' => fake()->numberBetween(1, 30) * 0.1,
        ];
    }
}
