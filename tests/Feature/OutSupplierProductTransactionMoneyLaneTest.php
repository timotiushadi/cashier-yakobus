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
 * Covers the three money lanes from issue #84.
 *
 * The rule these tests pin down: the cafe absorbs the variance, and the vendor
 * is paid in full for everything that left the display case. The old code paid
 * the vendor on the SYSTEM basis, so unrecorded losses were deducted from the
 * vendor's transfer - the exact opposite.
 */
class OutSupplierProductTransactionMoneyLaneTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsCashier(): User
    {
        $role = Role::create(['title' => 'Admin']);

        // `description` is NOT NULL in the schema but absent from $fillable.
        $permission = new Permission;
        $permission->forceFill([
            'title' => 'out_supply_create',
            'description' => 'Test permission',
        ])->save();

        $role->permission()->attach($permission);

        $user = User::factory()->create();
        $user->role()->attach($role);

        // Gates register in AppServiceProvider::boot(), which already ran
        // against an empty permission table.
        (new \App\Providers\AppServiceProvider($this->app))->boot();

        return $user;
    }

    /**
     * The worked example from issue #84: deposited 10, system remainder 4,
     * real remainder 3, price 10.000, charity 10%.
     */
    private function makeProduct(array $productOverrides = [], int $charityRate = 10): Product
    {
        $supplier = Supplier::create([
            'name' => 'Vendor Uji',
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => $charityRate,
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
        ], $productOverrides));
    }

    private function submit(User $user, Product $product, int $realQuantity)
    {
        return $this->actingAs($user)->postJson(route('frontsite.out.product.store'), [
            'supplier_id' => $product->supplier_id,
            'products' => [[
                'product_id' => $product->id,
                'real_quantity' => $realQuantity,
            ]],
        ]);
    }

    public function test_it_stores_the_three_lanes_from_the_worked_example(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->submit($user, $product, 3)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        // Sold real 7 -> 7 x 10.000 = 70.000 gross, 90% of it to the vendor.
        $this->assertSame(70000, (int) $row->real_gross);
        $this->assertSame(63000, (int) $row->vendor_payable);

        // Sold system 6 -> the money that actually reached the till.
        $this->assertSame(60000, (int) $row->recorded_gross);

        // Real 3 vs system 4: one item gone with no sale behind it.
        $this->assertSame(-10000, (int) $row->variance_amount);
    }

    public function test_vendor_is_paid_on_the_real_basis_not_the_system_basis(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->submit($user, $product, 3)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        // The regression this issue exists for: the old code paid
        // 6 x 10.000 x 90% = 54.000, docking the vendor for the cafe's loss.
        $this->assertNotSame(54000, (int) $row->vendor_payable);
        $this->assertSame(63000, (int) $row->vendor_payable);
        $this->assertGreaterThan((int) $row->recorded_gross * 0.9, (int) $row->vendor_payable);
    }

    public function test_a_positive_variance_carries_value_too(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        // More left on the shelf than the system thinks: 5 real vs 4 system.
        $this->submit($user, $product, 5)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        // The old code priced only the negative side and left this at 0.
        $this->assertSame(10000, (int) $row->variance_amount);
        $this->assertSame('LEBIH', $row->declaration);

        // Vendor is paid for 5 sold, not 6: fewer goods actually left.
        $this->assertSame(50000, (int) $row->real_gross);
        $this->assertSame(45000, (int) $row->vendor_payable);
    }

    public function test_no_variance_leaves_the_two_bases_agreeing(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->submit($user, $product, 4)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        $this->assertSame(0, (int) $row->variance_amount);
        $this->assertSame('SAMA', $row->declaration);
        $this->assertSame((int) $row->recorded_gross, (int) $row->real_gross);
    }

    public function test_the_charity_rate_is_read_from_the_supplier(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct(charityRate: 25);

        $this->submit($user, $product, 3)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        // 70.000 x 75%. A hard-coded 10% would give 63.000.
        $this->assertSame(52500, (int) $row->vendor_payable);
    }

    public function test_money_is_computed_server_side_not_taken_from_the_payload(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        // A client trying to inflate its own payout.
        $this->actingAs($user)->postJson(route('frontsite.out.product.store'), [
            'supplier_id' => $product->supplier_id,
            'products' => [[
                'product_id' => $product->id,
                'real_quantity' => 3,
                'vendor_payable' => 9999999,
                'real_gross' => 9999999,
                'recorded_gross' => 9999999,
                'variance_amount' => 9999999,
                'sold_quantity' => 99,
                'differences_quantity' => 99,
                'declaration' => 'SAMA',
            ]],
        ])->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        $this->assertSame(63000, (int) $row->vendor_payable);
        $this->assertSame(70000, (int) $row->real_gross);
        $this->assertSame(60000, (int) $row->recorded_gross);
        $this->assertSame(-10000, (int) $row->variance_amount);
        $this->assertSame(6, (int) $row->sold_quantity);
        $this->assertSame(-1, (int) $row->differences_quantity);
        // Derived from the real numbers, so the payload's "SAMA" is ignored.
        $this->assertSame('KURANG', $row->declaration);
    }

    public function test_quantities_and_money_are_stored_on_the_same_basis(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->submit($user, $product, 3)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();

        $price = (int) $row->selling_price;
        $deposited = (int) $row->deposited_quantity;

        // Each stored money figure must be reconstructable from the stored
        // quantities; a mismatch here means an audit cannot reconcile the row.
        $this->assertSame((int) $row->sold_quantity * $price, (int) $row->recorded_gross);
        $this->assertSame(($deposited - (int) $row->real_quantity) * $price, (int) $row->real_gross);
        $this->assertSame((int) $row->differences_quantity * $price, (int) $row->variance_amount);
    }

    public function test_resubmitting_a_corrected_count_rewrites_the_lanes(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct();

        $this->submit($user, $product, 3)->assertCreated();
        $this->assertSame(63000, (int) OutSupplierProductTransaction::firstOrFail()->vendor_payable);

        // Vendor recounts and finds one more on the shelf.
        $this->submit($user, $product, 4)->assertCreated();

        $this->assertSame(1, OutSupplierProductTransaction::count());

        $row = OutSupplierProductTransaction::firstOrFail();
        $this->assertSame(54000, (int) $row->vendor_payable);
        $this->assertSame(0, (int) $row->variance_amount);
        $this->assertSame('SAMA', $row->declaration);
    }

    public function test_high_volume_inventory_greater_than_255_can_be_stored(): void
    {
        $user = $this->actingAsCashier();
        $product = $this->makeProduct([
            'initial_quantity' => 500,
            'stock_quantity' => 400,
        ]);

        // Hand count 376 units (greater than TINYINT max 255)
        $this->submit($user, $product, 376)->assertCreated();

        $row = OutSupplierProductTransaction::firstOrFail();
        $this->assertSame(376, (int) $row->real_quantity);
        $this->assertSame(100, (int) $row->sold_quantity);
        $this->assertSame(500, (int) $row->deposited_quantity);
        $this->assertSame(-24, (int) $row->differences_quantity);
        $this->assertSame('KURANG', $row->declaration);
    }
}

