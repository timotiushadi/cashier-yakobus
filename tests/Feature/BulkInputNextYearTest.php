<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BulkInputNextYearTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $role = Role::create(['title' => 'Admin']);
        foreach (['supplier_create', 'product_create'] as $permName) {
            $perm = new Permission;
            $perm->forceFill([
                'title' => $permName,
                'description' => 'Test permission',
            ])->save();
            $role->permission()->attach($perm->id);
        }

        $user = User::factory()->create();
        $user->role()->attach($role->id);

        foreach (['supplier_create', 'product_create'] as $permName) {
            \Illuminate\Support\Facades\Gate::define($permName, fn () => true);
        }

        return $user;
    }

    public function test_bulk_store_suppliers_for_next_year_and_reject_conflicts(): void
    {
        $user = $this->actingAsAdmin();
        $nextYear = now()->year + 1;

        $res = $this->actingAs($user)->postJson(route('backsite.supplier.bulk.store'), [
            'year' => $nextYear,
            'suppliers' => [
                [
                    'no' => 1,
                    'name' => 'Vendor Alpha',
                    'contact' => '081234',
                    'address' => 'Jl. Mawar',
                    'charity_rate' => 10,
                    'bca_account_number' => '1234567890',
                    'bca_account_name' => 'Alpha',
                    'is_active' => true,
                ],
                [
                    'no' => 2,
                    'name' => 'Vendor Beta',
                    'charity_rate' => 15,
                ],
            ],
        ]);

        $res->assertOk()->assertJsonPath('created_count', 2);

        $this->assertDatabaseHas('supplier', [
            'year' => $nextYear,
            'no' => 1,
            'name' => 'Vendor Alpha',
            'charity_rate' => 10,
        ]);
        $this->assertDatabaseHas('supplier', [
            'year' => $nextYear,
            'no' => 2,
            'name' => 'Vendor Beta',
            'charity_rate' => 15,
        ]);

        // Duplicate number in the same target year must be rejected with 422
        $conflictRes = $this->actingAs($user)->postJson(route('backsite.supplier.bulk.store'), [
            'year' => $nextYear,
            'suppliers' => [
                [
                    'no' => 1,
                    'name' => 'Vendor Conflict',
                    'charity_rate' => 10,
                ],
            ],
        ]);

        $conflictRes->assertStatus(422);
    }

    public function test_bulk_store_products_for_next_year_generates_barcode_and_sets_zero_stock_pending_activation(): void
    {
        $user = $this->actingAsAdmin();
        $nextYear = now()->year + 1;

        $supplier = Supplier::create([
            'year' => $nextYear,
            'no' => 5,
            'name' => 'Vendor Next Year',
            'contact' => '-',
            'address' => '-',
            'charity_rate' => 10,
            'is_active' => true,
        ]);

        $category = ProductCategory::create(['name' => 'Makanan']);

        $res = $this->actingAs($user)->postJson(route('backsite.product.bulk.store'), [
            'supplier_id' => $supplier->id,
            'products' => [
                [
                    'name' => 'Nasi Goreng',
                    'category_id' => $category->id,
                    'selling_price' => 20000,
                    'barcode_quota' => 2,
                ],
                [
                    'name' => 'Es Teh',
                    'category_id' => $category->id,
                    'selling_price' => 5000,
                    'barcode_quota' => 1,
                ],
            ],
        ]);

        $res->assertOk()->assertJsonPath('created_count', 2);

        $products = Product::where('supplier_id', $supplier->id)->orderBy('id')->get();
        $this->assertCount(2, $products);
        $this->assertNotEquals($products[0]->barcode, $products[1]->barcode);

        foreach ($products as $product) {
            $this->assertNotEmpty($product->barcode);
            $this->assertSame(0, (int) $product->stock_quantity);
            $this->assertSame(0, (int) $product->initial_quantity);
            $this->assertFalse((bool) $product->is_selling);
            $this->assertTrue((bool) $product->pending_activation);
        }

        $this->assertSame(18000, (int) $products[0]->return_price);
        $this->assertSame(4500, (int) $products[1]->return_price);
    }

    public function test_source_products_endpoint_returns_previous_year_menu(): void
    {
        $user = $this->actingAsAdmin();
        $currentYear = now()->year;
        $nextYear = $currentYear + 1;

        $category = ProductCategory::create(['name' => 'Snack']);

        $oldSupplier = Supplier::create([
            'year' => $currentYear,
            'no' => 12,
            'name' => 'Vendor Lama',
            'contact' => '-',
            'address' => '-',
            'charity_rate' => 10,
            'is_active' => true,
        ]);

        Product::create([
            'supplier_id' => $oldSupplier->id,
            'category_id' => $category->id,
            'name' => 'Risoles',
            'selling_price' => 7000,
            'next_selling_price' => 8000,
            'return_price' => 6300,
            'barcode_quota' => 3,
            'initial_quantity' => 10,
            'stock_quantity' => 5,
            'barcode' => '261201',
            'is_selling' => true,
        ]);

        $newSupplier = Supplier::create([
            'year' => $nextYear,
            'no' => 12,
            'name' => 'Vendor Lama',
            'contact' => '-',
            'address' => '-',
            'charity_rate' => 10,
            'is_active' => true,
        ]);

        $res = $this->actingAs($user)->getJson(route('backsite.product.bulk.source-products', [
            'supplier_id' => $newSupplier->id,
            'source_year' => $currentYear,
        ]));

        $res->assertOk()
            ->assertJsonPath('products.0.name', 'Risoles')
            ->assertJsonPath('products.0.selling_price', 8000)
            ->assertJsonPath('products.0.barcode_quota', 3);
    }

    public function test_vendor_number_limit_is_150_for_2027_and_100_for_2026(): void
    {
        $user = $this->actingAsAdmin();

        $res2027 = $this->actingAs($user)->getJson(route('api.supplier.available-number', ['year' => 2027]));
        $res2027->assertOk()->assertJsonPath('max_no', 150);
        $this->assertContains(150, $res2027->json('numbers'));

        $res2026 = $this->actingAs($user)->getJson(route('api.supplier.available-number', ['year' => 2026]));
        $res2026->assertOk()->assertJsonPath('max_no', 100);
        $this->assertNotContains(101, $res2026->json('numbers'));

        $store2027 = $this->actingAs($user)->postJson(route('backsite.supplier.bulk.store'), [
            'year' => 2027,
            'suppliers' => [
                ['no' => 150, 'name' => 'Vendor 150', 'charity_rate' => 10],
            ],
        ]);
        $store2027->assertOk()->assertJsonPath('created_count', 1);

        $store2026Invalid = $this->actingAs($user)->postJson(route('backsite.supplier.bulk.store'), [
            'year' => 2026,
            'suppliers' => [
                ['no' => 101, 'name' => 'Vendor 101', 'charity_rate' => 10],
            ],
        ]);
        $store2026Invalid->assertStatus(422);
    }

    public function test_source_suppliers_endpoint_returns_suppliers_with_products_for_requested_year(): void
    {
        $user = $this->actingAsAdmin();
        $category = ProductCategory::create(['name' => 'Minuman']);

        $supplier2027 = Supplier::create([
            'year' => 2027,
            'no' => 7,
            'name' => 'Vendor 2027',
            'contact' => '081111',
            'address' => 'Jl. Melati',
            'charity_rate' => 10,
            'is_active' => true,
        ]);

        Product::create([
            'supplier_id' => $supplier2027->id,
            'category_id' => $category->id,
            'name' => 'Es Teh',
            'selling_price' => 5000,
            'return_price' => 4500,
            'barcode_quota' => 2,
            'initial_quantity' => 0,
            'stock_quantity' => 0,
            'barcode' => '2700701',
            'is_selling' => true,
        ]);

        $res = $this->actingAs($user)->getJson(route('backsite.supplier.bulk.source-suppliers', [
            'source_year' => 2027,
        ]));

        $res->assertOk()
            ->assertJsonPath('source_year', 2027)
            ->assertJsonPath('suppliers.0.name', 'Vendor 2027')
            ->assertJsonPath('suppliers.0.product.0.name', 'Es Teh');
    }

    public function test_bulk_store_suppliers_with_edited_products_creates_products_and_calculates_return_price(): void
    {
        $user = $this->actingAsAdmin();
        $category = ProductCategory::create(['name' => 'Kue']);

        $res = $this->actingAs($user)->postJson(route('backsite.supplier.bulk.store'), [
            'year' => 2027,
            'copy_products' => true,
            'suppliers' => [
                [
                    'no' => 120,
                    'name' => 'Vendor Baru Dengan Menu',
                    'charity_rate' => 10,
                    'is_active' => false,
                    'products' => [
                        [
                            'name' => 'Kue Lumpur',
                            'category_id' => $category->id,
                            'selling_price' => 10000,
                            'barcode_quota' => 4,
                            'is_selling' => true,
                        ],
                    ],
                ],
            ],
        ]);

        $res->assertOk()
            ->assertJsonPath('created_count', 1)
            ->assertJsonPath('copied_products_count', 1);

        $this->assertDatabaseHas('supplier', [
            'year' => 2027,
            'no' => 120,
            'name' => 'Vendor Baru Dengan Menu',
            'is_active' => false,
        ]);

        $this->assertDatabaseHas('product', [
            'name' => 'Kue Lumpur',
            'selling_price' => 10000,
            'return_price' => 9000,
            'barcode_quota' => 4,
        ]);
    }
}
