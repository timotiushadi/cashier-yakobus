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

/**
 * Covers the carry-over flag added in issue #85.
 *
 * The flag marks the exception to the house rule: normally the vendor takes
 * unsold goods home the same day and the weekly reset zeroes everything, but
 * church-owned freezer stock legitimately sits across weeks. This issue adds
 * the column and the way to set it; the reset that reads it is #86.
 */
class ProductCarryOverFlagTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $role = Role::create(['title' => 'Admin']);

        // `description` is NOT NULL in the schema but absent from $fillable.
        $permission = new Permission;
        $permission->forceFill([
            'title' => 'product_update',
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
            'name' => 'Es Krim',
            'stock_quantity' => 150,
            'initial_quantity' => 150,
            'barcode' => '1234567890123',
            'barcode_quota' => 10,
            'selling_price' => 10000,
            'return_price' => 9000,
            'is_selling' => true,
        ], $overrides));
    }

    /** The full field set update() expects, so a test can vary one field. */
    private function updatePayload(Product $product, array $overrides = []): array
    {
        return array_merge([
            'category_id' => $product->category_id,
            'name' => $product->name,
            'selling_price' => $product->selling_price,
            'stock_quantity' => $product->stock_quantity,
            'initial_quantity' => $product->initial_quantity,
            'return_price' => $product->return_price,
            'barcode_quota' => $product->barcode_quota,
        ], $overrides);
    }

    public function test_a_product_does_not_carry_over_by_default(): void
    {
        $product = $this->makeProduct();

        // The house rule is return-it-all; carrying over is opted into.
        $this->assertFalse($product->fresh()->is_carry_over);
    }

    public function test_the_flag_is_cast_to_a_boolean_not_left_as_an_integer(): void
    {
        $product = $this->makeProduct(['is_carry_over' => true]);

        // A raw 1 reaching the frontend makes a bound checkbox read a value
        // rather than a checked state.
        $this->assertTrue($product->fresh()->is_carry_over);
        $this->assertIsBool($product->fresh()->is_carry_over);
    }

    public function test_it_can_be_marked_as_carry_over_through_the_edit_form(): void
    {
        $user = $this->actingAsAdmin();
        $product = $this->makeProduct();

        $this->actingAs($user)
            ->patch(
                route('backsite.product.update', $product->id),
                $this->updatePayload($product, ['is_carry_over' => true])
            )
            ->assertSessionHasNoErrors();

        $this->assertTrue($product->fresh()->is_carry_over);
    }

    public function test_it_can_be_unmarked_again(): void
    {
        $user = $this->actingAsAdmin();
        $product = $this->makeProduct(['is_carry_over' => true]);

        $this->actingAs($user)
            ->patch(
                route('backsite.product.update', $product->id),
                $this->updatePayload($product, ['is_carry_over' => false])
            )
            ->assertSessionHasNoErrors();

        $this->assertFalse($product->fresh()->is_carry_over);
    }

    public function test_an_update_that_omits_the_field_leaves_the_mark_alone(): void
    {
        $user = $this->actingAsAdmin();
        $product = $this->makeProduct(['is_carry_over' => true]);

        // Editing the price from a form that does not carry the flag must not
        // silently expose the product to the weekly reset.
        $this->actingAs($user)
            ->patch(
                route('backsite.product.update', $product->id),
                $this->updatePayload($product, ['selling_price' => 12000])
            )
            ->assertSessionHasNoErrors();

        $product->refresh();

        $this->assertTrue($product->is_carry_over);
        $this->assertSame(12000, (int) $product->selling_price);
    }

    public function test_it_rejects_a_non_boolean_flag(): void
    {
        $user = $this->actingAsAdmin();
        $product = $this->makeProduct();

        $this->actingAs($user)
            ->patch(
                route('backsite.product.update', $product->id),
                $this->updatePayload($product, ['is_carry_over' => 'kadang'])
            )
            ->assertSessionHasErrors('is_carry_over');

        $this->assertFalse($product->fresh()->is_carry_over);
    }

    public function test_the_flag_is_per_product_not_per_supplier(): void
    {
        $frozen = $this->makeProduct(['is_carry_over' => true]);

        // Same supplier, a second product that is not kept in the freezer.
        $shelf = Product::create([
            'supplier_id' => $frozen->supplier_id,
            'category_id' => $frozen->category_id,
            'name' => 'Roti',
            'stock_quantity' => 20,
            'initial_quantity' => 20,
            'barcode' => '9876543210987',
            'barcode_quota' => 10,
            'selling_price' => 5000,
            'return_price' => 4500,
            'is_selling' => true,
        ]);

        // Not all of a vendor's goods may sit - only the frozen ones - so the
        // two products under one supplier must be able to disagree.
        $this->assertTrue($frozen->fresh()->is_carry_over);
        $this->assertFalse($shelf->fresh()->is_carry_over);
    }
}
