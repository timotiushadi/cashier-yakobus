<?php

namespace Database\Seeders;

use App\Models\Supplier;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $supplier = [
            [
                'name' => 'Suster',
                'contact' => '08123456789',
                'address' => 'Jl. Merdeka No. 1',
            ],
            [
                'name' => 'Pak Satrio',
                'contact' => '081234567899',
                'address' => 'Jl. Merdeka No. 2',
            ],
        ];

        Supplier::insert($supplier);
    }
}
