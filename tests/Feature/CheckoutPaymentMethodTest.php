<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductSellingTransaction;
use App\Models\Role;
use App\Models\SellingPayment;
use App\Models\SellingSession;
use App\Models\Supplier;
use App\Models\User;
use App\Support\PaymentMethodConfig;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The checkout, end to end (issue #98).
 *
 * Until now this path had no test that ran to completion. The controller
 * wrote the numeric dropdown ID into `selling_payment.payment_method`, an
 * enum of strings: MySQL quietly reinterpreted the integer as a positional
 * index, and sqlite - which the test suite runs on - refused it with a CHECK
 * violation. So the most important flow in the application, a cashier
 * finishing a sale, could not be exercised at all.
 *
 * These tests exist as much for the flow as for the enum. Payment method is
 * the thing that was broken, but what actually needed covering was checkout.
 */
class CheckoutPaymentMethodTest extends TestCase
{
    use RefreshDatabase;

    private function cashier(): User
    {
        $role = Role::create(['title' => 'Kasir '.uniqid()]);

        // `description` is NOT NULL in the schema but absent from $fillable.
        $permission = new Permission;
        $permission->forceFill([
            'title' => 'sell_create',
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
            'no' => random_int(1, 9999),
            'year' => now()->year,
        ]);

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

    private function checkout(User $user, Product $product, array $overrides = [])
    {
        $session = SellingSession::create(['name' => 'Sesi Uji']);

        return $this->actingAs($user)->postJson(route('frontsite.selling.product.store'), [
            'data' => array_merge([
                'session_id' => $session->id,
                'items' => [[
                    'id' => $product->id,
                    'quantity' => 2,
                    'selling_price' => 10000,
                    'total_price' => 20000,
                ]],
                'payment_method' => PaymentMethodConfig::cashId(),
                'total_payment' => 20000,
                'amount_received' => 50000,
                'refund' => 30000,
            ], $overrides),
        ]);
    }

    // ------------------------------------------------------------------
    // The column holds names, so a name is what must land in it
    // ------------------------------------------------------------------

    /**
     * The JSON calls cash 'Tunai'; the enum calls it 'Cash/Tunai'. That gap
     * is the whole reason PaymentMethodConfig::ENUM_NAMES exists, so pin the
     * exact string rather than "some non-numeric value".
     */
    public function test_a_cash_sale_stores_the_enum_name_not_the_id(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product)->assertOk();

        $this->assertSame('Cash/Tunai', SellingPayment::first()->payment_method);
    }

    public function test_a_qris_sale_stores_the_enum_name(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product, [
            'payment_method' => PaymentMethodConfig::idFor('QRIS'),
            'amount_received' => 20000,
            'refund' => 0,
        ])->assertOk();

        $this->assertSame('QRIS', SellingPayment::first()->payment_method);
    }

    /**
     * The failure mode this issue is really about. QRIS has ID 3 today and
     * sits third in the enum, so the old positional coercion happened to be
     * right. Nothing enforced that alignment - it was luck. This asserts the
     * value is resolved by name, so renumbering the JSON can't silently turn
     * QRIS sales into 'Transfer via BCA'.
     */
    public function test_the_stored_name_does_not_depend_on_the_id_matching_the_enum_position(): void
    {
        $this->assertSame('Cash/Tunai', PaymentMethodConfig::enumValueForId(1));
        $this->assertSame('QRIS', PaymentMethodConfig::enumValueForId(3));

        // ID 2 was dropped from the JSON but is still the second enum value.
        // Under positional coercion it would have resolved to 'Transfer via
        // BCA'; by name it resolves to nothing at all.
        $this->assertNull(PaymentMethodConfig::enumValueForId(2));
    }

    public function test_an_unknown_payment_method_is_rejected_before_the_database(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product, ['payment_method' => 99])
            ->assertStatus(422);

        // Nothing may survive a rejected checkout.
        $this->assertSame(0, SellingPayment::count());
        $this->assertSame(10, (int) $product->fresh()->stock_quantity);
    }

    /**
     * ID 2 passed the old hardcoded Rule::in([1, 2, 3]) even though the
     * dropdown can no longer produce it. Validation now follows the JSON.
     */
    public function test_an_id_the_dropdown_no_longer_offers_is_rejected(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product, ['payment_method' => 2])
            ->assertStatus(422);

        $this->assertSame(0, SellingPayment::count());
    }

    // ------------------------------------------------------------------
    // Checkout itself - untested until this issue made it runnable
    // ------------------------------------------------------------------

    public function test_a_completed_sale_records_payment_stock_and_line_items(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product)->assertOk();

        $payment = SellingPayment::first();
        $this->assertSame(20000, (int) $payment->amount);
        $this->assertSame(50000, (int) $payment->amount_received);
        $this->assertSame(30000, (int) $payment->refund);

        $this->assertSame(8, (int) $product->fresh()->stock_quantity);

        // #83's price snapshot: the line item keeps the price charged, so a
        // later price change can't rewrite this sale's history.
        $line = ProductSellingTransaction::first();
        $this->assertSame(2, (int) $line->quantity);
        $this->assertSame(10000, (int) $line->price);
    }

    /**
     * The total is recomputed server-side from the product's own price, so a
     * tampered or stale cart can't set its own total.
     */
    public function test_the_total_is_computed_from_the_product_price_not_the_payload(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product, [
            'items' => [[
                'id' => $product->id,
                'quantity' => 2,
                'selling_price' => 1, // a lie
                'total_price' => 2,   // also a lie
            ]],
            'total_payment' => 2,
        ])->assertOk();

        $this->assertSame(20000, (int) SellingPayment::first()->amount);
    }

    public function test_cash_short_of_the_total_is_rejected(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product, [
            'amount_received' => 5000,
            'refund' => 0,
        ])->assertStatus(422);

        $this->assertSame(0, SellingPayment::count());
        $this->assertSame(10, (int) $product->fresh()->stock_quantity);
    }

    /**
     * Non-cash is paid exactly, whatever the client claims it handed over.
     */
    public function test_a_non_cash_sale_never_records_a_refund(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct();

        $this->checkout($cashier, $product, [
            'payment_method' => PaymentMethodConfig::idFor('QRIS'),
            'amount_received' => 50000,
            'refund' => 30000,
        ])->assertOk();

        $payment = SellingPayment::first();
        $this->assertSame(20000, (int) $payment->amount_received);
        $this->assertSame(0, (int) $payment->refund);
    }

    public function test_selling_more_than_the_stock_is_rejected(): void
    {
        $cashier = $this->cashier();
        $product = $this->makeProduct(['stock_quantity' => 1]);

        $this->checkout($cashier, $product)->assertStatus(422);

        $this->assertSame(1, (int) $product->fresh()->stock_quantity);
        $this->assertSame(0, SellingPayment::count());
    }

    public function test_checkout_is_gated_behind_sell_create(): void
    {
        $user = User::factory()->create();
        $product = $this->makeProduct();

        $this->checkout($user, $product)->assertForbidden();
    }
}
