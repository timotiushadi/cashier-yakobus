<?php

namespace Tests\Feature;

use App\Models\OutSupplierProductTransaction;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductResetBatch;
use App\Models\ProductResetLine;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Covers the rule-based weekly reset from issue #86.
 *
 * The reset used to zero every product unconditionally, which burned the
 * church-owned freezer stock that legitimately sits across weeks, and left no
 * trace of what it changed. These tests pin both halves: the rules, and the
 * history that makes them auditable.
 */
class ProductResetRulesTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $role = Role::create(['title' => 'Admin']);

        // `description` is NOT NULL in the schema but absent from $fillable.
        $permission = new Permission;
        $permission->forceFill([
            'title' => 'product_reset',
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

    private function makeSupplier(): Supplier
    {
        return Supplier::create([
            'name' => 'Vendor Uji',
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => 10,
            'no' => 1,
            'year' => now()->year,
        ]);
    }

    private function makeProduct(Supplier $supplier, array $overrides = []): Product
    {
        static $barcode = 1000000000000;

        $category = ProductCategory::firstOrCreate(['name' => 'Makanan']);

        return Product::create(array_merge([
            'supplier_id' => $supplier->id,
            'category_id' => $category->id,
            'name' => 'Produk Uji',
            'stock_quantity' => 40,
            'initial_quantity' => 100,
            'barcode' => (string) $barcode++,
            'barcode_quota' => 10,
            'selling_price' => 10000,
            'return_price' => 9000,
            'is_selling' => true,
        ], $overrides));
    }

    private function makeReturnRow(Product $product, int $realQuantity, ?string $date = null): OutSupplierProductTransaction
    {
        return OutSupplierProductTransaction::create([
            'return_date' => $date ?? now()->toDateString(),
            'supplier_id' => $product->supplier_id,
            'product_id' => $product->id,
            'deposited_quantity' => $product->initial_quantity,
            'selling_price' => $product->selling_price,
            'sold_quantity' => 0,
            'real_quantity' => $realQuantity,
            'differences_quantity' => 0,
            // The money lanes are irrelevant to the reset - it only reads
            // `real_quantity` - but `recorded_gross` and `variance_amount`
            // are NOT NULL, so the row cannot be built without them.
            'recorded_gross' => 0,
            'real_gross' => 0,
            'vendor_payable' => 0,
            'variance_amount' => 0,
            'declaration' => 'SAMA',
        ]);
    }

    private function reset(User $user)
    {
        return $this->actingAs($user)->post(route('backsite.product.reset'));
    }

    public function test_a_vendor_product_is_reset_to_zero(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier);
        $this->makeReturnRow($product, 12);

        $this->reset($user)->assertOk();

        $product->refresh();

        // The vendor takes the goods home, so a remainder in the system next
        // week would be a phantom.
        $this->assertSame(0, (int) $product->stock_quantity);
        $this->assertSame(0, (int) $product->initial_quantity);
    }

    public function test_a_carry_over_product_keeps_the_hand_counted_remainder(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['is_carry_over' => true]);
        $this->makeReturnRow($product, 150);

        $this->reset($user)->assertOk();

        $product->refresh();

        // The freezer stock really is still there; zeroing it destroys it.
        $this->assertSame(150, (int) $product->stock_quantity);

        // initial_quantity follows, because next week's deposit baseline is
        // what is actually in the freezer.
        $this->assertSame(150, (int) $product->initial_quantity);
    }

    public function test_it_uses_the_real_count_not_the_system_remainder(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();

        // System says 40 left, the hand count with the vendor says 37.
        $product = $this->makeProduct($supplier, [
            'is_carry_over' => true,
            'stock_quantity' => 40,
        ]);
        $this->makeReturnRow($product, 37);

        $this->reset($user)->assertOk();

        $this->assertSame(37, (int) $product->fresh()->stock_quantity);
    }

    public function test_a_carry_over_product_with_no_return_row_falls_back_to_zero(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $counted = $this->makeProduct($supplier, ['is_carry_over' => true]);
        $uncounted = $this->makeProduct($supplier, [
            'is_carry_over' => true,
            'name' => 'Tidak Dihitung',
        ]);

        $this->makeReturnRow($counted, 150);

        $this->reset($user)->assertOk();

        // Carrying the unverified system number forward would preserve a
        // figure nobody checked, so it goes to 0 - but under its own rule so
        // it can be found afterwards.
        $this->assertSame(0, (int) $uncounted->fresh()->stock_quantity);

        $this->assertDatabaseHas('product_reset_line', [
            'product_id' => $uncounted->id,
            'rule' => ProductResetLine::RULE_CARRY_OVER_NO_COUNT,
        ]);
    }

    public function test_an_absent_vendor_is_reset_like_everyone_else(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();

        // No return row at all: the vendor never showed up. The goods are
        // still physically on the shelf, but the house rule is they deposit
        // again next week, so the count starts from nothing.
        $product = $this->makeProduct($supplier, ['stock_quantity' => 25]);

        $this->reset($user)->assertOk();

        $this->assertSame(0, (int) $product->fresh()->stock_quantity);
    }

    public function test_it_records_a_history_line_per_product(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();

        $vendorProduct = $this->makeProduct($supplier, [
            'name' => 'Roti',
            'stock_quantity' => 8,
            'initial_quantity' => 30,
        ]);
        $frozen = $this->makeProduct($supplier, [
            'name' => 'Es Krim',
            'is_carry_over' => true,
            'stock_quantity' => 40,
            'initial_quantity' => 200,
        ]);

        $this->makeReturnRow($vendorProduct, 8);
        $this->makeReturnRow($frozen, 150);

        $this->reset($user)->assertOk();

        $batch = ProductResetBatch::sole();

        $this->assertSame($user->id, $batch->triggered_by);
        $this->assertSame(2, $batch->product_count);

        // Before AND after, so the change is reconstructable rather than just
        // the end state being visible.
        $this->assertDatabaseHas('product_reset_line', [
            'batch_id' => $batch->id,
            'product_id' => $vendorProduct->id,
            'product_name' => 'Roti',
            'rule' => ProductResetLine::RULE_RESET_ZERO,
            'stock_before' => 8,
            'stock_after' => 0,
            'initial_before' => 30,
            'initial_after' => 0,
        ]);

        $this->assertDatabaseHas('product_reset_line', [
            'batch_id' => $batch->id,
            'product_id' => $frozen->id,
            'product_name' => 'Es Krim',
            'rule' => ProductResetLine::RULE_CARRY_OVER,
            'stock_before' => 40,
            'stock_after' => 150,
            'initial_before' => 200,
            'initial_after' => 150,
        ]);
    }

    public function test_it_refuses_to_run_twice_against_the_same_cycle(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['is_carry_over' => true]);
        $this->makeReturnRow($product, 150);

        $this->reset($user)->assertOk();

        // Wednesday: 50 more arrive from the factory and go straight into the
        // freezer case.
        $product->forceFill(['stock_quantity' => 200])->save();

        $this->reset($user)->assertStatus(409);

        // A second run would have written 150 back over a real 200.
        $this->assertSame(200, (int) $product->fresh()->stock_quantity);
        $this->assertSame(1, ProductResetBatch::count());
    }

    public function test_a_later_cycle_can_be_reset_again(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['is_carry_over' => true]);

        $this->makeReturnRow($product, 150, now()->subWeek()->toDateString());
        $this->reset($user)->assertOk();

        // Next Sunday's count.
        $this->makeReturnRow($product, 90, now()->toDateString());
        $this->reset($user)->assertOk();

        $this->assertSame(90, (int) $product->fresh()->stock_quantity);
        $this->assertSame(2, ProductResetBatch::count());
    }

    public function test_it_only_touches_the_current_year(): void
    {
        $user = $this->actingAsAdmin();

        $oldSupplier = $this->makeSupplier();
        $oldSupplier->forceFill(['year' => now()->year - 1])->save();
        $archived = $this->makeProduct($oldSupplier, ['stock_quantity' => 33]);

        $current = $this->makeProduct($this->makeSupplier(), ['stock_quantity' => 33]);

        $this->reset($user)->assertOk();

        // Last year's numbers are history; rewriting them would corrupt an
        // already-closed period.
        $this->assertSame(33, (int) $archived->fresh()->stock_quantity);
        $this->assertSame(0, (int) $current->fresh()->stock_quantity);
    }

    public function test_it_requires_the_reset_permission(): void
    {
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['stock_quantity' => 25]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('backsite.product.reset'))
            ->assertForbidden();

        $this->assertSame(25, (int) $product->fresh()->stock_quantity);
        $this->assertSame(0, ProductResetBatch::count());
    }

    public function test_manual_reset_zeros_vendor_and_preserves_carry_over_stock(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $vendorProduct = $this->makeProduct($supplier, ['name' => 'Kue', 'stock_quantity' => 15]);
        $carryProduct = $this->makeProduct($supplier, ['name' => 'Es Krim', 'is_carry_over' => true, 'stock_quantity' => 150]);

        $this->makeReturnRow($carryProduct, 150);
        $this->reset($user)->assertOk();

        // Wednesday freezer restock to 200, vendor has new stock of 20
        $carryProduct->forceFill(['stock_quantity' => 200])->save();
        $vendorProduct->forceFill(['stock_quantity' => 20])->save();

        // Standard reset fails with 409 because cycle was already reset
        $this->reset($user)->assertStatus(409);

        // Emergency manual reset succeeds (issue #116)
        $response = $this->actingAs($user)->post(route('backsite.product.reset'), [
            'force_manual' => true,
        ]);
        $response->assertOk();

        // Vendor product is zeroed out
        $this->assertSame(0, (int) $vendorProduct->fresh()->stock_quantity);
        $this->assertSame(0, (int) $vendorProduct->fresh()->initial_quantity);

        // Carry-over preserves its current 200
        $this->assertSame(200, (int) $carryProduct->fresh()->stock_quantity);
        $this->assertSame(200, (int) $carryProduct->fresh()->initial_quantity);

        $this->assertDatabaseHas('product_reset_line', [
            'product_id' => $vendorProduct->id,
            'rule' => ProductResetLine::RULE_MANUAL_RESET_ZERO,
            'stock_before' => 20,
            'stock_after' => 0,
        ]);

        $this->assertDatabaseHas('product_reset_line', [
            'product_id' => $carryProduct->id,
            'rule' => ProductResetLine::RULE_MANUAL_CARRY_OVER,
            'stock_before' => 200,
            'stock_after' => 200,
        ]);
    }

    public function test_manual_reset_applies_carry_over_adjustments_if_provided(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $carryProduct = $this->makeProduct($supplier, ['is_carry_over' => true, 'stock_quantity' => 200]);

        $response = $this->actingAs($user)->post(route('backsite.product.reset'), [
            'force_manual' => true,
            'carry_over_adjustments' => [
                $carryProduct->id => 185,
            ],
        ]);
        $response->assertOk();

        $this->assertSame(185, (int) $carryProduct->fresh()->stock_quantity);
        $this->assertSame(185, (int) $carryProduct->fresh()->initial_quantity);

        $this->assertDatabaseHas('product_reset_line', [
            'product_id' => $carryProduct->id,
            'rule' => ProductResetLine::RULE_MANUAL_CARRY_OVER,
            'stock_before' => 200,
            'stock_after' => 185,
        ]);
    }

    public function test_get_reset_status_endpoint(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $carryProduct = $this->makeProduct($supplier, ['name' => 'Es Lilin', 'is_carry_over' => true, 'stock_quantity' => 50]);

        // Before any return row
        $res = $this->actingAs($user)->get(route('backsite.product.reset-status'));
        $res->assertOk();
        $this->assertFalse($res->json('has_pending_out'));
        $this->assertCount(1, $res->json('carry_over_products'));

        // After return row is created
        $this->makeReturnRow($carryProduct, 45, '2026-09-20');
        $res = $this->actingAs($user)->get(route('backsite.product.reset-status'));
        $res->assertOk();
        $this->assertTrue($res->json('has_pending_out'));
        $this->assertSame('2026-09-20', $res->json('source_return_date'));

        // After cycle reset
        $this->reset($user)->assertOk();
        $res = $this->actingAs($user)->get(route('backsite.product.reset-status'));
        $res->assertOk();
        $this->assertFalse($res->json('has_pending_out'));
        $this->assertTrue($res->json('is_already_reset'));
    }

    public function test_a_late_return_row_on_same_date_after_reset_re_enables_normal_reset(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $carryProduct = $this->makeProduct($supplier, ['is_carry_over' => true, 'stock_quantity' => 200]);

        $today = now()->toDateString();
        $this->makeReturnRow($carryProduct, 150, $today);
        $this->reset($user)->assertOk();

        // Duplicate reset without any new /out row still returns 409
        $this->reset($user)->assertStatus(409);

        // A late /out row is recorded/updated on the same return_date after the reset
        $this->travel(5)->minutes();
        $otherProduct = $this->makeProduct($supplier, ['is_carry_over' => true, 'stock_quantity' => 80]);
        $this->makeReturnRow($otherProduct, 40, $today);

        $statusRes = $this->actingAs($user)->get(route('backsite.product.reset-status'));
        $statusRes->assertOk();
        $this->assertTrue($statusRes->json('has_pending_out'));
        $this->assertFalse($statusRes->json('is_already_reset'));

        // Normal reset succeeds again and applies the new return count
        $this->reset($user)->assertOk();
        $this->assertSame(40, (int) $otherProduct->fresh()->stock_quantity);
    }

    public function test_get_reset_status_ignores_previous_year_return_rows(): void
    {
        $user = $this->actingAsAdmin();
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['is_carry_over' => true, 'stock_quantity' => 50]);

        $lastYearDate = now()->subYear()->toDateString();
        $this->makeReturnRow($product, 30, $lastYearDate);

        $res = $this->actingAs($user)->get(route('backsite.product.reset-status'));
        $res->assertOk();
        $this->assertNull($res->json('source_return_date'));
        $this->assertFalse($res->json('has_pending_out'));
        $this->assertFalse($res->json('is_already_reset'));
    }
}
