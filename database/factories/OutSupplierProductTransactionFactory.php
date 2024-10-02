<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\OutSupplierProductTransaction>
 */
class OutSupplierProductTransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $soldQuantity = fake()->numberBetween(1, 100);
        $totalAmount = fake()->randomFloat(2,1,100);

        return [
            'return_date' => fake()->date(),
            'supplier_id' => Supplier::inRandomOrder()->first()->id,
            'product_id' => Product::inRandomOrder()->first()->id,
            'sold_quantity' => $soldQuantity,
            'total_amount' => $totalAmount,
            'profit_amount' => $soldQuantity * $totalAmount,
        ];
    }
}
