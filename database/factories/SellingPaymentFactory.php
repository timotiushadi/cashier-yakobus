<?php

namespace Database\Factories;

use App\Models\SellingTransaction;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\SellingPayment>
 */
class SellingPaymentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'selling_transaction_id' => SellingTransaction::inRandomOrder()->first()->id,
            'payment_date' => fake()->date(),
            'amount' => fake()->numberBetween(1,100),
            'paymnet_method' => fake()->numberBetween(1,3)
        ];
    }
}
