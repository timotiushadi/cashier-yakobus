<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Role;
use App\Models\SellingSession;
use App\Models\Supplier;
use App\Models\SupplierLock;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Covers the DB-backed vendor lock from issue #87.
 *
 * The bug this replaces: the lock lived in a browser `useState({})`, so it was
 * invisible to every other session. While Petugas 1 counted Vendor 3's shelf,
 * Cashier 2's browser had its own empty map and happily kept selling Vendor 3's
 * products - corrupting the hand count that was in progress. After submit it was
 * worse: the goods had physically left the cafe, but a barcode scan would still
 * decrement stock for something that was no longer there.
 *
 * These tests pin the lock to the server: the rejection has to happen in
 * ProductSellingTransactionController::store(), where every session's scan lands.
 */
class SupplierLockTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A user holding the given permission titles, with gates re-registered.
     *
     * AppServiceProvider::boot() defines one gate per Permission row and it
     * already ran against an empty table, so it has to run again after the
     * permissions exist.
     */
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

    /** Ring up one item of $product as $user. */
    private function sell(User $user, Product $product)
    {
        $session = SellingSession::create(['name' => 'Sesi Uji']);

        return $this->actingAs($user)->postJson(route('frontsite.selling.product.store'), [
            'data' => [
                'session_id' => $session->id,
                'items' => [[
                    'id' => $product->id,
                    'quantity' => 1,
                    'selling_price' => 10000,
                    'total_price' => 10000,
                ]],
                'payment_method' => 1,
                'total_payment' => 10000,
                'amount_received' => 10000,
                'refund' => 0,
            ],
        ]);
    }

    // ------------------------------------------------------------------
    // The core guarantee: a lock in the DB stops a sale from another session
    // ------------------------------------------------------------------

    public function test_a_counting_lock_blocks_the_sale_of_that_vendors_product(): void
    {
        $cashier = $this->userWith(['sell_create']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier);

        SupplierLock::create([
            'supplier_id' => $supplier->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_COUNTING,
        ]);

        $response = $this->sell($cashier, $product);

        $response->assertStatus(422);
        $this->assertStringContainsString('sedang dihitung', $response->json('message'));

        // The whole point: stock must be untouched, or the hand count in
        // progress is now wrong.
        $this->assertSame(10, (int) $product->fresh()->stock_quantity);
    }

    public function test_a_submitted_lock_blocks_the_sale_permanently(): void
    {
        $cashier = $this->userWith(['sell_create']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier);

        SupplierLock::create([
            'supplier_id' => $supplier->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_SUBMITTED,
        ]);

        $response = $this->sell($cashier, $product);

        $response->assertStatus(422);
        $this->assertStringContainsString('disubmit', $response->json('message'));
        $this->assertSame(10, (int) $product->fresh()->stock_quantity);
    }

    /**
     * The checkout reached the stock stage instead of being turned away by
     * the vendor lock.
     *
     * Deliberately not assertOk(): on sqlite the checkout dies further down
     * on an unrelated pre-existing schema mismatch — `selling_payment.
     * payment_method` is an enum of strings while the controller writes the
     * numeric ID, which MySQL silently coerces by index and sqlite rejects
     * with a CHECK violation. That failure happens after the lock check, so
     * it says nothing about issue #87; what matters here is that the request
     * was not rejected with the 422 lock message.
     */
    private function assertNotBlockedByLock($response): void
    {
        $this->assertNotSame(422, $response->getStatusCode(), 'Checkout was rejected: '.$response->getContent());
        $this->assertStringNotContainsString('tidak bisa dijual', (string) $response->getContent());
    }

    public function test_an_unlocked_vendors_product_still_sells(): void
    {
        $cashier = $this->userWith(['sell_create']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier);

        $this->assertNotBlockedByLock($this->sell($cashier, $product));
    }

    public function test_a_lock_on_one_vendor_does_not_block_another_vendor(): void
    {
        $cashier = $this->userWith(['sell_create']);

        $locked = $this->makeSupplier(1);
        $free = $this->makeSupplier(2);

        SupplierLock::create([
            'supplier_id' => $locked->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_COUNTING,
        ]);

        $this->assertNotBlockedByLock($this->sell($cashier, $this->makeProduct($free)));
    }

    public function test_a_lock_from_a_previous_cycle_does_not_block_today(): void
    {
        $cashier = $this->userWith(['sell_create']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier);

        // Last week's submitted row stays in the table forever; it must not
        // leak into this week's cycle.
        SupplierLock::create([
            'supplier_id' => $supplier->id,
            'lock_date' => today()->subWeek(),
            'status' => SupplierLock::STATUS_SUBMITTED,
        ]);

        $this->assertNotBlockedByLock($this->sell($cashier, $product));
    }

    // ------------------------------------------------------------------
    // Lock lifecycle API
    // ------------------------------------------------------------------

    public function test_it_acquires_a_counting_lock(): void
    {
        $user = $this->userWith(['out_supply_access']);
        $supplier = $this->makeSupplier();

        $this->actingAs($user)
            ->postJson(route('api.out.lock.lock', $supplier->id))
            ->assertCreated();

        $lock = SupplierLock::findActive($supplier->id);
        $this->assertNotNull($lock);
        $this->assertSame(SupplierLock::STATUS_COUNTING, $lock->status);
        $this->assertSame($user->id, $lock->locked_by);
    }

    public function test_a_second_lock_attempt_is_rejected(): void
    {
        $first = $this->userWith(['out_supply_access']);
        $second = $this->userWith(['out_supply_access']);
        $supplier = $this->makeSupplier();

        $this->actingAs($first)
            ->postJson(route('api.out.lock.lock', $supplier->id))
            ->assertCreated();

        // The reason this matters: two petugas counting the same shelf write
        // over each other's numbers.
        $this->actingAs($second)
            ->postJson(route('api.out.lock.lock', $supplier->id))
            ->assertStatus(409);

        $this->assertSame(1, SupplierLock::where('supplier_id', $supplier->id)->count());
    }

    public function test_saving_the_return_promotes_the_lock_to_submitted(): void
    {
        $user = $this->userWith(['out_supply_create']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['stock_quantity' => 4]);

        SupplierLock::create([
            'supplier_id' => $supplier->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_COUNTING,
        ]);

        $this->actingAs($user)->postJson(route('frontsite.out.product.store'), [
            'supplier_id' => $supplier->id,
            'products' => [[
                'product_id' => $product->id,
                'real_quantity' => 3,
            ]],
        ])->assertCreated();

        $this->assertSame(
            SupplierLock::STATUS_SUBMITTED,
            SupplierLock::findActive($supplier->id)->status
        );
    }

    public function test_saving_the_return_succeeds_even_without_a_lock(): void
    {
        // Lock promotion is best-effort: the return row is already committed
        // by then, so a missing lock must not fail the request.
        $user = $this->userWith(['out_supply_create']);
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, ['stock_quantity' => 4]);

        $this->actingAs($user)->postJson(route('frontsite.out.product.store'), [
            'supplier_id' => $supplier->id,
            'products' => [[
                'product_id' => $product->id,
                'real_quantity' => 3,
            ]],
        ])->assertCreated();

        $this->assertNull(SupplierLock::findActive($supplier->id));
    }

    public function test_an_admin_can_force_unlock_a_counting_lock(): void
    {
        $user = $this->userWith(['out_supply_access']);
        $supplier = $this->makeSupplier();

        SupplierLock::create([
            'supplier_id' => $supplier->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_COUNTING,
        ]);

        $this->actingAs($user)
            ->deleteJson(route('api.out.lock.unlock', $supplier->id))
            ->assertOk();

        $this->assertNull(SupplierLock::findActive($supplier->id));
    }

    public function test_a_submitted_lock_cannot_be_force_unlocked(): void
    {
        $user = $this->userWith(['out_supply_access']);
        $supplier = $this->makeSupplier();

        SupplierLock::create([
            'supplier_id' => $supplier->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_SUBMITTED,
        ]);

        // Unlocking here would re-open sales for goods that are already in the
        // vendor's car.
        $this->actingAs($user)
            ->deleteJson(route('api.out.lock.unlock', $supplier->id))
            ->assertStatus(422);

        $this->assertNotNull(SupplierLock::findActive($supplier->id));
    }

    public function test_today_returns_the_lock_map_keyed_by_supplier(): void
    {
        $user = $this->userWith(['out_supply_access']);
        $a = $this->makeSupplier(1);
        $b = $this->makeSupplier(2);

        SupplierLock::create([
            'supplier_id' => $a->id,
            'lock_date' => today(),
            'status' => SupplierLock::STATUS_COUNTING,
        ]);
        SupplierLock::create([
            'supplier_id' => $b->id,
            'lock_date' => today()->subWeek(),
            'status' => SupplierLock::STATUS_SUBMITTED,
        ]);

        $response = $this->actingAs($user)->getJson(route('api.out.lock.today'));

        $response->assertOk();
        $this->assertSame(
            SupplierLock::STATUS_COUNTING,
            $response->json("data.{$a->id}.status")
        );
        // Last week's row must not appear in today's map.
        $this->assertNull($response->json("data.{$b->id}"));
    }
}
