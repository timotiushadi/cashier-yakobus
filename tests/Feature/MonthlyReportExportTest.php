<?php

namespace Tests\Feature;

use App\Exports\MonthlyReportExport;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductSellingTransaction;
use App\Models\SellingSession;
use App\Models\SellingTransaction;
use App\Models\Supplier;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Covers the weekly vendor payout figures from issue #102.
 *
 * This report is the basis for paying vendors, which is what separates it
 * from #99: a wrong number on the dashboard misleads a reader, a wrong number
 * here moves the wrong amount of money.
 *
 * Bruto used to be `current selling_price * total sold`. Prices are promoted
 * between periods (`next_selling_price`) and the report is split by week, so
 * it is the report most likely to be pricing older sales at a newer price. A
 * vendor who raised prices was overpaid for earlier weeks; one who lowered
 * them was underpaid.
 *
 * Column indexes used below (from headings()):
 *   7 = Sold, 9 = Selling price, 11 = Bruto, 12 = Net
 */
class MonthlyReportExportTest extends TestCase
{
    use RefreshDatabase;

    private const COL_SOLD = 7;

    private const COL_PRICE = 9;

    private const COL_BRUTO = 11;

    private const COL_NET = 12;

    private function makeSupplier(int $charityRate = 10): Supplier
    {
        return Supplier::create([
            'name' => 'Vendor Uji',
            'contact' => '08123456789',
            'address' => 'Jl. Uji',
            'charity_rate' => $charityRate,
            'no' => random_int(1, 9999),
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
            'initial_quantity' => 20,
            'barcode' => (string) random_int(1000000000000, 9999999999999),
            'selling_price' => $sellingPrice,
            'return_price' => 0,
            'is_selling' => true,
        ]);
    }

    /**
     * A sale on $soldAt, recorded the way checkout records it - with the
     * price snapshotted onto the line item.
     */
    private function sell(Product $product, int $quantity, ?int $priceAtSale, Carbon $soldAt, int $sessionId = 1): void
    {
        $session = SellingSession::firstOrCreate(
            ['id' => $sessionId],
            ['name' => "Sesi {$sessionId}"]
        );

        $user = User::factory()->create();

        $transaction = SellingTransaction::create([
            'created_by' => $user->id,
            'session_id' => $session->id,
        ]);

        // created_at drives which weekly sheet the sale lands on, and it is
        // not fillable.
        $transaction->forceFill(['created_at' => $soldAt])->save();

        $line = ProductSellingTransaction::create([
            'product_id' => $product->id,
            'selling_transaction_id' => $transaction->id,
            'quantity' => $quantity,
            'price' => $priceAtSale,
        ]);

        $line->forceFill(['created_at' => $soldAt])->save();
    }

    /**
     * The mapped rows of one weekly sheet, for the month containing $date.
     */
    private function sheetRows(Carbon $date, int $sheetIndex = 0): array
    {
        $sheets = (new MonthlyReportExport($date->month, $date->year))->sheets();

        $sheet = $sheets[$sheetIndex];

        $rows = [];
        foreach ($sheet->collection() as $supplier) {
            foreach ($sheet->map($supplier) as $row) {
                $rows[] = $row;
            }
        }

        return $rows;
    }

    /** A Sunday guaranteed to sit inside the first weekly sheet. */
    private function firstSundayOfThisMonth(): Carbon
    {
        $date = Carbon::now()->startOfMonth();

        return $date->isSunday() ? $date : $date->next(Carbon::SUNDAY);
    }

    // ------------------------------------------------------------------
    // The payout figures
    // ------------------------------------------------------------------

    /**
     * The heart of issue #102: sell, then change the price. What the vendor
     * is paid must not move.
     */
    public function test_a_later_price_change_does_not_alter_a_past_payout(): void
    {
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, 10000);
        $sunday = $this->firstSundayOfThisMonth();

        $this->sell($product, 4, 10000, $sunday); // 40.000 actually charged

        // A new period is activated and the price doubles.
        $product->update(['selling_price' => 20000]);

        $rows = $this->sheetRows($sunday);

        $this->assertSame(40000, (int) $rows[0][self::COL_BRUTO]);
        // Net is Bruto less the 10% charity rate.
        $this->assertSame(36000, (int) $rows[0][self::COL_NET]);
    }

    /**
     * One product sold at two prices in the same week. Bruto has to be the
     * sum of each sale at its own price, not a single multiplication.
     */
    public function test_two_prices_in_one_week_are_summed_per_sale(): void
    {
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, 8000);
        $sunday = $this->firstSundayOfThisMonth();

        $this->sell($product, 2, 10000, $sunday, 1); // 20.000
        $this->sell($product, 3, 8000, $sunday, 2);  // 24.000

        $rows = $this->sheetRows($sunday);

        $this->assertSame(5, (int) $rows[0][self::COL_SOLD]);
        $this->assertSame(44000, (int) $rows[0][self::COL_BRUTO]);
    }

    /**
     * With two prices behind one Bruto, showing a single price would make the
     * row look like an arithmetic mistake.
     */
    public function test_the_price_column_says_bervariasi_when_prices_differ(): void
    {
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, 8000);
        $sunday = $this->firstSundayOfThisMonth();

        $this->sell($product, 1, 10000, $sunday, 1);
        $this->sell($product, 1, 8000, $sunday, 2);

        $this->assertSame('Bervariasi', $this->sheetRows($sunday)[0][self::COL_PRICE]);
    }

    public function test_the_price_column_shows_the_charged_price_when_it_is_consistent(): void
    {
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, 8000);
        $sunday = $this->firstSundayOfThisMonth();

        $this->sell($product, 2, 10000, $sunday);

        // Charged 10.000; the catalogue now says 8.000. The report is about
        // what was charged.
        $this->assertSame(10000, (int) $this->sheetRows($sunday)[0][self::COL_PRICE]);
    }

    /**
     * #83's migration backfilled every row, so NULL should not occur. If one
     * slips through it must approximate, never zero out - a zero here is an
     * unpaid vendor.
     */
    public function test_a_missing_snapshot_falls_back_to_the_current_price(): void
    {
        $supplier = $this->makeSupplier();
        $product = $this->makeProduct($supplier, 7000);
        $sunday = $this->firstSundayOfThisMonth();

        $this->sell($product, 2, null, $sunday);

        $this->assertSame(14000, (int) $this->sheetRows($sunday)[0][self::COL_BRUTO]);
    }

    public function test_a_product_with_no_sales_reports_zero_bruto(): void
    {
        $supplier = $this->makeSupplier();
        $this->makeProduct($supplier, 9000);

        $rows = $this->sheetRows($this->firstSundayOfThisMonth());

        $this->assertSame('0', (string) $rows[0][self::COL_BRUTO]);
        // Nothing was charged, so the catalogue price is what to show.
        $this->assertSame(9000, (int) $rows[0][self::COL_PRICE]);
    }

    /**
     * The charity rate is the vendor's own, not a hardcoded 10%.
     */
    public function test_net_uses_the_suppliers_charity_rate(): void
    {
        $supplier = $this->makeSupplier(20);
        $product = $this->makeProduct($supplier, 10000);
        $sunday = $this->firstSundayOfThisMonth();

        $this->sell($product, 5, 10000, $sunday);

        $rows = $this->sheetRows($sunday);

        $this->assertSame(50000, (int) $rows[0][self::COL_BRUTO]);
        $this->assertSame(40000, (int) $rows[0][self::COL_NET]);
    }
}
