<?php

namespace Tests\Feature;

use App\Models\OutSupplierProductTransaction;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Covers the snapshot columns added in issue #83.
 *
 * The point of those columns is that a return row must stay readable after
 * the weekly reset wipes `product.stock_quantity` and the price moves on.
 * Most of these tests therefore mutate the product AFTER the return and
 * assert the row did not follow it.
 */
class OutSupplierProductTransactionSnapshotTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsCashier(): User
    {
        // The form request authorizes on role_id 1|2, and the route is gated
        // by the `out_supply_create` permission, so the user needs both.
        $role = Role::create(['title' => 'Admin']);

        // `description` is NOT NULL in the schema but absent from the model's
        // $fillable, so it has to be set past mass assignment.
        $permission = new Permission();
        $permission->forceFill([
            'title' => 'out_supply_create',
            'description' => 'Test permission',
        ])->save();

        $role->permission()->attach($permission);

        $user = User::factory()->create();
        $user->role()->attach($role);

        // Gates are registered in AppServiceProvider::boot(), which already
        // ran against an empty permission table. Re-register now that the
        // permission exists.
        (new \App\Providers\AppServiceProvider($this->app))->boot();

        return $user;
    }

    private function makeProduct(array $overrides = []): Product
    {
        $supplier = Supplier::create([
            'name' => 'Vendor Uji',
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => 10,
            'no' => 1,
            'year' => now()->year,
        ]);

        $category = ProductCategory::create(['name' => 'Makanan']);

        return Product::create(array_merge([
            'supplier_id' => $supplier->id,
            'category_id' => $category->id,
            'name' => 'Kue Lapis',
            'stock_quantity' => 4,
            'initial_quantity' => 10,
            'barcode' => '1234567890123',
            'selling_price' => 10000,
            'return_price' => 0,
            'is_selling' => true,
        ], $overrides));
    }

    /** Minimal valid payload; the values here are deliberately not the snapshot. */
    private function payloadFor(Product $product, array $overrides = []): array
    {
        return [
            'supplier_id' => $product->supplier_id,
            'products' => [array_merge([
                'product_id' => $product->id,
                'sold_quantity' => 6,
                'real_quantity' => 3,
                'differences_quantity' => -1,
                'sold_bruto' => 60000,
                'real_bruto' => 30000,
                'differences_bruto' => -10000,
            ], $overrides)],
        ];
    }

    public function test_it_snapshots_deposited_quantity_and_price_from_the_product(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->actingAs($user)
            ->postJson(route('frontsite.out.product.store'), $this->payloadFor($product))
            ->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        $this->assertSame(10, (int) $row->deposited_quantity);
        $this->assertSame(10000, (int) $row->selling_price);
    }

    public function test_snapshot_survives_the_weekly_reset_and_a_price_change(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->actingAs($user)
            ->postJson(route('frontsite.out.product.store'), $this->payloadFor($product))
            ->assertCreated();

        // What the end-of-cycle reset plus a new period does to the product.
        $product->update([
            'stock_quantity' => 0,
            'initial_quantity' => 0,
            'selling_price' => 15000,
        ]);

        $row = OutSupplierProductTransaction::firstOrFail();

        // Without the snapshot both of these would now read 0 / 15000, and the
        // past return would be unreconstructable.
        $this->assertSame(10, (int) $row->deposited_quantity);
        $this->assertSame(10000, (int) $row->selling_price);
    }

    public function test_snapshot_is_read_server_side_not_taken_from_the_payload(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        // A client trying to dictate the numbers the audit rests on.
        $payload = $this->payloadFor($product, [
            'deposited_quantity' => 999,
            'selling_price' => 999999,
        ]);

        $this->actingAs($user)
            ->postJson(route('frontsite.out.product.store'), $payload)
            ->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        $this->assertSame(10, (int) $row->deposited_quantity);
        $this->assertSame(10000, (int) $row->selling_price);
    }

    public function test_it_snapshots_a_soft_deleted_product_instead_of_writing_nulls(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        // The request validator's `exists:product,id` still passes for a
        // soft-deleted product, so store() has to find it with withTrashed().
        $product->delete();

        $this->actingAs($user)
            ->postJson(route('frontsite.out.product.store'), $this->payloadFor($product))
            ->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        $this->assertNotNull($row->deposited_quantity);
        $this->assertSame(10, (int) $row->deposited_quantity);
        $this->assertSame(10000, (int) $row->selling_price);
    }

    public function test_resubmitting_the_same_day_refreshes_the_snapshot_without_duplicating(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->actingAs($user)
            ->postJson(route('frontsite.out.product.store'), $this->payloadFor($product))
            ->assertCreated();

        // Vendor turns up late with a corrected count, and the deposit was
        // edited in between.
        $product->update(['initial_quantity' => 12]);

        $this->actingAs($user)
            ->postJson(route('frontsite.out.product.store'), $this->payloadFor($product, [
                'real_quantity' => 5,
            ]))
            ->assertCreated();

        // updateOrCreate is anchored on supplier+product+date, so this is a
        // correction of the same row, not a second one.
        $this->assertSame(1, OutSupplierProductTransaction::count());
        $this->assertSame(12, (int) OutSupplierProductTransaction::firstOrFail()->deposited_quantity);
    }
}
