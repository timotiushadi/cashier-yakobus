<?php

namespace Database\Factories;

use App\Models\SellingSession;
use App\Models\SellingTransaction;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\SellingTransaction>
 */
class SellingTransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'created_by' => SellingTransaction::inRandomOrder()->first()->id,
            'session_id' => SellingSession::inRandomOrder()->first()->id,
            'total_amount' => fake()->numberBetween(1,100),
        ];
    }
}
