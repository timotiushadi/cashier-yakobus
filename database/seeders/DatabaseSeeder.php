<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;

use App\Models\FutureProduct;
use App\Models\FutureSupplier;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\ProductCategory;
use App\Models\SellingExpenses;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Supplier::factory()->count(10)->create();
        $this->call([
            UserSeeder::class,
            PermissionSeeder::class,
            RoleSeeder::class,
            PermissionRoleSeeder::class,
            RoleUserSeeder::class,
            SellingSessionSeeder::class,
            // SupplierSeeder::class,
            ProductCategorySeeder::class,
            FutureSupplierSeeder::class,
            FutureProductSeeder::class,
            // ProductSeeder::class,
        ]);
        // SellingExpenses::factory()->count(5)->create();
    }
}
