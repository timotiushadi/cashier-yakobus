<?php

namespace Tests\Feature;

use App\Models\InSupplierProductTransaction;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Covers the per-vendor deposit note from issue #88.
 *
 * The note replaces the hand-written paper the petugas carries to the count.
 * The field flow stays the same - counting happens walking the display case,
 * so the paper keeps its empty "Sisa" and "Terjual" columns. The single thing
 * this issue guarantees is that the deposited figure printed on the paper is
 * the same number the system holds, which a hand-written note could not.
 *
 * That is why these tests care mostly about ONE number: `initial_quantity`.
 */
class DepositNoteTest extends TestCase
{
    use RefreshDatabase;

    private function userWith(array $permissionTitles): User
    {
        $role = Role::create(['title' => 'Tester '.uniqid()]);

        foreach ($permissionTitles as $title) {
            // `description` is NOT NULL in the schema but absent from $fillable.
            $permission = new Permission;
            $permission->forceFill([
                'title' => $title,
                'description' => 'Test permission',
            ])->save();

            $role->permission()->attach($permission);
        }

        $user = User::factory()->create();
        $user->role()->attach($role);

        // Gates register in AppServiceProvider::boot(), which already ran
        // against an empty permission table.
        (new \App\Providers\AppServiceProvider($this->app))->boot();

        return $user;
    }

    private function makeSupplier(int $no = 1): Supplier
    {
        return Supplier::create([
            'name' => "Vendor {$no}",
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => 10,
            'no' => $no,
            'year' => now()->year,
        ]);
    }

    private function makeProduct(Supplier $supplier, array $overrides = []): Product
    {
        $category = ProductCategory::firstOrCreate(['name' => 'Makanan']);

        return Product::create(array_merge([
            'supplier_id' => $supplier->id,
            'category_id' => $category->id,
            'name' => 'Kue Lapis',
            'stock_quantity' => 10,
            'initial_quantity' => 10,
            'barcode' => (string) random_int(1000000000000, 9999999999999),
            'selling_price' => 10000,
            'return_price' => 0,
            'is_selling' => true,
        ], $overrides));
    }

    private function note(User $user, Supplier $supplier)
    {
        return $this->actingAs($user)
            ->get(route('backsite.transaction.in.note', $supplier->id));
    }

    public function test_it_renders_the_note_for_a_supplier(): void
    {
        $user = $this->userWith(['supply_access']);
        $supplier = $this->makeSupplier(7);
        $this->makeProduct($supplier, ['name' => 'Kue Lapis']);

        $this->note($user, $supplier)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Backsite/Operational/Report/InSupplierProduct/DepositNote')
                ->where('supplier.no', 7)
                ->where('supplier.name', 'Vendor 7')
                ->has('products', 1)
                ->where('products.0.name', 'Kue Lapis')
            );
    }

    /**
     * The reason this issue exists: the paper's deposited figure has to be
     * the same number the return screen prices the payout from, which is
     * `product.initial_quantity`.
     */
    public function test_the_deposited_figure_comes_from_initial_quantity(): void
    {
        $user = $this->userWith(['supply_access']);
        $supplier = $this->makeSupplier();

        // Sales have already eaten into stock_quantity. The note must still
        // print what was deposited, not what is left.
        $this->makeProduct($supplier, [
            'initial_quantity' => 12,
            'stock_quantity' => 5,
        ]);

        $this->note($user, $supplier)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('products.0.initial_quantity', 12)
            );
    }

    /**
     * A vendor can deposit twice in one cycle. Summing the stock-in rows
     * would print a figure that disagrees with the return screen - exactly
     * the drift this issue removes.
     */
    public function test_two_deposits_in_one_cycle_print_as_one_combined_figure(): void
    {
        $user = $this->userWith(['supply_access']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['initial_quantity' => 18]);

        InSupplierProductTransaction::create([
            'supply_date' => today(),
            'supplier_id' => $supplier->id,
            'product_id' => $product->id,
            'supply_quantity' => 10,
            'base_price' => 10000,
            'total_amount' => 100000,
        ]);
        InSupplierProductTransaction::create([
            'supply_date' => today(),
            'supplier_id' => $supplier->id,
            'product_id' => $product->id,
            'supply_quantity' => 8,
            'base_price' => 10000,
            'total_amount' => 80000,
        ]);

        $this->note($user, $supplier)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('products', 1)
                ->where('products.0.initial_quantity', 18)
            );
    }

    public function test_products_with_nothing_deposited_are_left_off(): void
    {
        $user = $this->userWith(['supply_access']);
        $supplier = $this->makeSupplier();

        $this->makeProduct($supplier, ['name' => 'Ada', 'initial_quantity' => 4]);
        // Nothing on the shelf means nothing to count.
        $this->makeProduct($supplier, ['name' => 'Kosong', 'initial_quantity' => 0]);

        $this->note($user, $supplier)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('products', 1)
                ->where('products.0.name', 'Ada')
            );
    }

    public function test_it_only_lists_that_suppliers_products(): void
    {
        $user = $this->userWith(['supply_access']);
        $mine = $this->makeSupplier(1);
        $theirs = $this->makeSupplier(2);

        $this->makeProduct($mine, ['name' => 'Punya Saya']);
        $this->makeProduct($theirs, ['name' => 'Punya Orang']);

        $this->note($user, $mine)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('products', 1)
                ->where('products.0.name', 'Punya Saya')
            );
    }

    public function test_an_unknown_supplier_is_a_404(): void
    {
        $user = $this->userWith(['supply_access']);

        $this->actingAs($user)
            ->get(route('backsite.transaction.in.note', 999))
            ->assertNotFound();
    }

    public function test_it_is_gated_behind_supply_access(): void
    {
        $user = $this->userWith(['sell_create']);
        $supplier = $this->makeSupplier();

        $this->note($user, $supplier)->assertForbidden();
    }
}
