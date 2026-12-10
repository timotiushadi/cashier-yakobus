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
 * Bulk selling status on the product list, scoped by supplier year.
 */
class ProductBulkSellingTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $role = Role::create(['title' => 'Admin']);

        $permission = new Permission;
        $permission->forceFill([
            'title' => 'product_sell_all',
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

    private function makeProduct(int $year, bool $isSelling): Product
    {
        $supplier = Supplier::create([
            'name' => "Vendor {$year}",
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => 10,
            'no' => Supplier::count() + 1,
            'year' => $year,
        ]);

        $category = ProductCategory::firstOrCreate(['name' => 'Makanan']);

        return Product::create([
            'supplier_id' => $supplier->id,
            'category_id' => $category->id,
            'name' => 'Es Krim',
            'stock_quantity' => 10,
            'initial_quantity' => 10,
            'barcode' => str_pad((string) $supplier->id, 8, '0', STR_PAD_LEFT),
            'barcode_quota' => 10,
            'selling_price' => 10000,
            'return_price' => 9000,
            'is_selling' => $isSelling,
        ]);
    }

    private function sellAll(array $payload)
    {
        return $this->actingAs($this->actingAsAdmin())
            ->patchJson(route('backsite.product.sell-all'), $payload);
    }

    public function test_selling_one_year_leaves_other_years_untouched(): void
    {
        $old = $this->makeProduct(2026, true);
        $new = $this->makeProduct(2027, false);

        $this->sellAll(['year' => 2027, 'is_selling' => true])->assertOk();

        $this->assertTrue((bool) $old->fresh()->is_selling);
        $this->assertTrue((bool) $new->fresh()->is_selling);
    }

    public function test_stopping_one_year_leaves_other_years_untouched(): void
    {
        $old = $this->makeProduct(2026, true);
        $new = $this->makeProduct(2027, true);

        $this->sellAll(['year' => 2026, 'is_selling' => false])->assertOk();

        $this->assertFalse((bool) $old->fresh()->is_selling);
        $this->assertTrue((bool) $new->fresh()->is_selling);
    }

    public function test_exclusive_sells_the_year_and_stops_the_rest(): void
    {
        $old = $this->makeProduct(2026, true);
        $new = $this->makeProduct(2027, false);

        $this->sellAll(['year' => 2027, 'is_selling' => true, 'exclusive' => true])
            ->assertOk();

        $this->assertFalse((bool) $old->fresh()->is_selling);
        $this->assertTrue((bool) $new->fresh()->is_selling);
    }

    public function test_without_a_year_every_product_changes(): void
    {
        $old = $this->makeProduct(2026, true);
        $new = $this->makeProduct(2027, false);

        $this->sellAll(['is_selling' => false])->assertOk();

        $this->assertFalse((bool) $old->fresh()->is_selling);
        $this->assertFalse((bool) $new->fresh()->is_selling);
    }

    public function test_the_target_status_is_required(): void
    {
        $product = $this->makeProduct(2026, true);

        $this->sellAll([])->assertStatus(422);

        $this->assertTrue((bool) $product->fresh()->is_selling);
    }
}
