<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\InSupplierProductTransaction>
 */
class InSupplierProductTransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $supplyQuantity = fake()->numberBetween(1, 100);
        $basePrice = fake()->randomFloat(2,1,100);

        return [
            'supply_date' => fake()->date(),
            'supplier_id' => Supplier::inRandomOrder()->first()->id,
            'product_id' => Product::inRandomOrder()->first()->id,
            'supply_quantity' => $supplyQuantity,
            'base_price' => $basePrice,
            'total_amount' => $supplyQuantity * $basePrice,
        ];
    }
}
