<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductSellingTransaction;
use App\Models\SellingSession;
use App\Models\SellingTransaction;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Covers the vendor sales ranking from issue #99.
 *
 * The report used to value every sale at the product's CURRENT
 * selling_price. Two properties of this system make that wrong rather than
 * merely imprecise: prices move between periods (`next_selling_price` is
 * promoted when a period is activated), and stock resets weekly, so the same
 * product recurs at different prices.
 *
 * Because the number drives a RANKING, the error is worse than a wrong total.
 * A vendor who raised prices was credited retroactively for the increase; one
 * who lowered them was penalised. The shift is uneven across vendors, so the
 * ORDER could come out wrong - which is the only thing this report is for.
 *
 * These tests therefore care about one thing above all: a price change after
 * the sale must not move the reported figure.
 */
class TopSuppliersBySalesTest extends TestCase
{
    use RefreshDatabase;

    private function makeSupplier(int $no, string $name): Supplier
    {
        return Supplier::create([
            'name' => $name,
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => 10,
            'no' => $no,
            'year' => now()->year,
        ]);
    }

    private function makeProduct(Supplier $supplier, int $sellingPrice): Product
    {
        $category = ProductCategory::firstOrCreate(['name' => 'Makanan']);

        return Product::create([
            'supplier_id' => $supplier->id,
            'category_id' => $category->id,
            'name' => 'Kue '.uniqid(),
            'stock_quantity' => 100,
            'initial_quantity' => 100,
            'barcode' => (string) random_int(1000000000000, 9999999999999),
            'selling_price' => $sellingPrice,
            'return_price' => 0,
            'is_selling' => true,
        ]);
    }

    /**
     * A sale of $quantity at $priceAtSale, recorded as the checkout records
     * it: the price is snapshotted onto the line item.
     */
    private function sell(Product $product, int $quantity, ?int $priceAtSale): void
    {
        $session = SellingSession::firstOrCreate(['name' => 'Sesi Uji']);
        $user = User::factory()->create();

        $transaction = SellingTransaction::create([
            'created_by' => $user->id,
            'session_id' => $session->id,
        ]);

        ProductSellingTransaction::create([
            'product_id' => $product->id,
            'selling_transaction_id' => $transaction->id,
            'quantity' => $quantity,
            'price' => $priceAtSale,
        ]);
    }

    private function ranking(): array
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->getJson(route('api.stats.top-suppliers'));

        $response->assertOk();

        return $response->json('data');
    }

    /**
     * The heart of issue #99. Sell at one price, then change the price. The
     * report must still show what was actually charged.
     */
    public function test_a_later_price_change_does_not_rewrite_past_sales(): void
    {
        $supplier = $this->makeSupplier(1, 'Vendor Satu');
        $product = $this->makeProduct($supplier, 10000);

        $this->sell($product, 3, 10000); // 30.000 actually charged

        // A new period lands and the price doubles.
        $product->update(['selling_price' => 20000]);

        $data = $this->ranking();

        $this->assertSame(30000, $data[0]['estimated_value']);
    }

    /**
     * The same product sold twice at different prices - the weekly reset makes
     * this ordinary, not exotic. Each sale must be valued at its own price.
     */
    public function test_two_sales_of_one_product_at_different_prices_are_valued_separately(): void
    {
        $supplier = $this->makeSupplier(1, 'Vendor Satu');
        $product = $this->makeProduct($supplier, 8000);

        $this->sell($product, 2, 10000); // 20.000 last week
        $this->sell($product, 2, 8000);  // 16.000 this week

        $this->assertSame(36000, $this->ranking()[0]['estimated_value']);
    }

    /**
     * The failure that actually mattered: not a wrong total, but a wrong
     * order. Vendor A genuinely out-sold Vendor B, then cut prices. Valued at
     * today's price, B would come out on top.
     */
    public function test_the_ranking_order_follows_what_was_charged_not_current_prices(): void
    {
        $a = $this->makeSupplier(1, 'Vendor A');
        $b = $this->makeSupplier(2, 'Vendor B');

        // A sold 10 units at 10.000 = 100.000
        $productA = $this->makeProduct($a, 10000);
        $this->sell($productA, 10, 10000);

        // B sold 8 units at 10.000 = 80.000
        $productB = $this->makeProduct($b, 10000);
        $this->sell($productB, 8, 10000);

        // A halves its price for the new period; B holds.
        $productA->update(['selling_price' => 5000]);

        $data = $this->ranking();

        // Under the old query A would have been valued at 50.000 and dropped
        // below B - reversing a ranking that was correct.
        $this->assertSame('Vendor A', $data[0]['supplier_name']);
        $this->assertSame(100000, $data[0]['estimated_value']);
        $this->assertSame('Vendor B', $data[1]['supplier_name']);
        $this->assertSame(80000, $data[1]['estimated_value']);
    }

    /**
     * #83's migration backfilled every existing row, so a NULL price should
     * not occur in practice. The fallback exists for rows that somehow escape
     * it, and must not produce a zero - that would silently erase a vendor's
     * sales rather than approximate them.
     */
    public function test_a_row_without_a_snapshot_falls_back_to_the_current_price(): void
    {
        $supplier = $this->makeSupplier(1, 'Vendor Satu');
        $product = $this->makeProduct($supplier, 7000);

        $this->sell($product, 2, null);

        $this->assertSame(14000, $this->ranking()[0]['estimated_value']);
    }

    public function test_sales_are_grouped_per_vendor_across_their_products(): void
    {
        $supplier = $this->makeSupplier(1, 'Vendor Satu');

        $this->sell($this->makeProduct($supplier, 10000), 1, 10000);
        $this->sell($this->makeProduct($supplier, 5000), 2, 5000);

        $data = $this->ranking();

        $this->assertCount(1, $data);
        $this->assertSame(20000, $data[0]['estimated_value']);
    }

    public function test_it_reports_nothing_when_there_are_no_sales(): void
    {
        $this->makeSupplier(1, 'Vendor Satu');

        $user = User::factory()->create();

        $this->actingAs($user)
            ->getJson(route('api.stats.top-suppliers'))
            ->assertOk()
            ->assertJsonPath('data', [])
            ->assertJsonPath('message', 'No sales attributable to any supplier this month.');
    }
}
