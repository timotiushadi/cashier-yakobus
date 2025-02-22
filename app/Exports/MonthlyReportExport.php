<?php

namespace App\Exports;

use Carbon\Carbon;
use App\Models\Supplier;
use Maatwebsite\Excel\Events\AfterSheet;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithEvents;
use PhpOffice\PhpSpreadsheet\Style\Border;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class MonthlyReportExport implements WithMultipleSheets
{
    private $month;
    private $year;

    public function __construct($month, $year)
    {
        $this->month = $month;
        $this->year = $year;
    }

    public function sheets(): array
    {
        $sheets = [];
        $startOfMonth = Carbon::create($this->year, $this->month, 1)->startOfMonth();
        $endOfMonth = $startOfMonth->copy()->endOfMonth();

        // Set date to the first Sunday on or after the start of the month
        $date = $startOfMonth->copy();
        if (!$date->isSunday()) {
            $date = $date->next(Carbon::SUNDAY);
        }

        // Initialize the week counter
        $weekCounter = 1;

        // Iterate over each week within the month
        while ($date->lessThanOrEqualTo($endOfMonth)) {
            $weekStart = $date->copy()->startOfWeek(Carbon::MONDAY);
            $weekEnd = $date->copy()->endOfWeek(Carbon::SUNDAY);

            // Fetch suppliers with filtered data for the week
            $suppliers = Supplier::with([
                'product' => function ($productQuery) use ($weekStart, $weekEnd) {
                    $productQuery->with([
                        'product_selling_transaction' => function ($productSellingQuery) use ($weekStart, $weekEnd) {
                            $productSellingQuery->with([
                                'selling_transaction'
                            ])->whereHas('selling_transaction', function ($query) use ($weekStart, $weekEnd) {
                                $query->whereBetween('created_at', [$weekStart, $weekEnd]);
                            });
                        },
                        'in_supplier_product_transaction' => function ($supplierProductQuery) use ($weekStart, $weekEnd) {
                            $supplierProductQuery->whereBetween('created_at', [$weekStart, $weekEnd]);
                        }
                    ]);
                }
            ])->get();

            // $suppliers =
            //     Supplier::with([
            //         'product' => function ($productQuery) use ($weekStart, $weekEnd) {
            //             $productQuery->with([
            //                 'product_selling_transaction' => function ($productSellingQuery) use ($weekStart, $weekEnd) {
            //                     $productSellingQuery->with([
            //                         'selling_transaction'
            //                     ]);
            //                 },
            //                 'in_supplier_product_transaction' => function ($supplierProductQuery) use ($weekStart, $weekEnd) {
            //                     // $supplierProductQuery->whereBetween('created_at', [$weekStart, $weekEnd]);
            //                 }
            //             ]);
            //         }
            //     ])->get();

            // dd($suppliers->toJson(JSON_PRETTY_PRINT));

            $sheets[] = new WeeklyReportSheet($suppliers, $weekStart, $weekEnd, $weekCounter);
            $weekCounter++;
            $date->addWeek(); // Move to the next week
        }

        return $sheets;
    }
}
class WeeklyReportSheet implements FromCollection, WithTitle, WithMapping, WithHeadings, ShouldAutoSize, WithEvents, WithColumnWidths
{
    private $suppliers;
    private $weekStart;
    private $weekEnd;
    private $weekNumber;

    public function __construct($suppliers, $weekStart, $weekEnd, $weekNumber)
    {
        // dd("Constructtor invoked", $suppliers->toJson(JSON_PRETTY_PRINT));
        $this->suppliers = $suppliers;
        $this->weekStart = $weekStart;
        $this->weekEnd = $weekEnd;
        $this->weekNumber = $weekNumber;
    }

    public function headings(): array
    {
        return [
            // First Row (Main Headers)
            ['Supplier', '', 'Product', 'Quantity', '', '', '', '', '', 'Price', '', 'Total', '', ''],
            // Second Row (Detailed Headers)
            ['ID', 'Name', '', 'In', 'Sesi-1', 'Sesi-2', 'Sesi-3', 'Sold', 'Return', 'Selling', '-10%', 'Bruto', 'Net(10% Charity)', 'Pay to Vendor']
        ];
    }

    public function title(): string
    {
        return "Week {$this->weekNumber}";
    }

    public function collection()
    {
        // dd(collect($this->suppliers)->toJson(JSON_PRETTY_PRINT));
        return collect($this->suppliers);
    }

    public function map($row): array
    {
        // dd($row->toJson(JSON_PRETTY_PRINT));
        // dd($this->suppliers->toArray());
        $rows = [];
        $totalNet = 0;

        foreach ($row['product'] as $index => $product) {

            // Initial quatity
            // $initialQuantities = $this->checkProduct($product['id']) ? $product['initial_quantity'] : '0';
            $initialQuantities = $product['initial_quantity'];

            // Initialize session quantities for 3 sessions
            $sessionQuantities = [
                1 => 0, // Session 1
                2 => 0, // Session 2
                3 => 0  // Session 3
            ];

            // Process each transaction and group by session
            foreach ($product['product_selling_transaction'] as $transaction) {
                if (!is_null($transaction['selling_transaction'])) {
                    $sessionId = $transaction['selling_transaction']['session_id'] ?? 0; // Get session ID
                    $quantity = $transaction['quantity'] ?? 0; // Get quantity

                    // Only consider Session 1, 2, and 3
                    if (array_key_exists($sessionId, $sessionQuantities)) {
                        $sessionQuantities[$sessionId] += $quantity;
                    }
                }
            }

            foreach ($product['in_supplier_product_transaction'] as $supplyTransaction) {
                if (!is_null($supplyTransaction)) {
                    $initialQuantities = $supplyTransaction['supply_quantity'];
                }
            }

            // Calculate totals for financial columns
            $soldQuantity = array_sum($sessionQuantities); // Total sold quantity across all sessions
            $bruto = $product['selling_price'] * $soldQuantity; // Bruto: Selling price * Sold quantity
            $net = $bruto * ((100 - $row['charity_rate']) / 100); // Net after 10% charity deduction
            $totalNet += $net; // Add to total net for the supplier

            // Add row for the current product
            $rows[] = [
                $index === 0 ? $row['id'] : '', // Supplier ID (only on the first row for this supplier)
                $index === 0 ? $row['name'] : '', // Supplier Name (only on the first row for this supplier)
                $product['name'], // Product Name
                $initialQuantities, // Initial Quantity (In)
                $sessionQuantities[1] ? $sessionQuantities[1] : '0', // Quantity sold in Session 1
                $sessionQuantities[2] ? $sessionQuantities[2] : '0', // Quantity sold in Session 2
                $sessionQuantities[3] ? $sessionQuantities[3] : '0', // Quantity sold in Session 3
                $soldQuantity ?: '0', // Sold Quantity
                $initialQuantities - $soldQuantity, // Return Quantity
                $product['selling_price'], // Selling Price
                $product['return_price'], // Return Price
                $bruto ?: '0', // Bruto
                $net ?: '0', // Net
                $index === count($row['product']) - 1 ? $totalNet : '' // Total Net only on the last row for the supplier
            ];
        }

        return $rows;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {

                // Get the sheet
                $sheet = $event->sheet->getDelegate();
                $suppliers = Supplier::withCount('product')->get();
                $rowCounter = 3; // Start after the heading rows

                foreach ($suppliers as $supplier) {
                    $productCount = $supplier->product_count;

                    if ($productCount > 0) {
                        // Merge cells for "Supplier ID" and "Supplier Name" columns
                        $startRow = $rowCounter;
                        $endRow = $rowCounter + $productCount - 1;
                        $sheet->mergeCells("A{$startRow}:A{$endRow}");
                        $sheet->mergeCells("B{$startRow}:B{$endRow}");
                        // Set border for each Supplier product
                        $sheet->getStyle("A{$endRow}:N{$endRow}")->applyFromArray([
                            'borders' => [
                                'bottom' => [
                                    'borderStyle' => Border::BORDER_MEDIUM,
                                    'color' => ['argb' => '000000'],
                                ],
                            ],
                        ]);
                        $sheet->getStyle("N{$endRow}")->applyFromArray([
                            'font' => [
                                'bold' => true,
                            ],
                        ]);
                    }

                    $rowCounter += $productCount;
                }

                // Merge header cells
                $sheet->mergeCells('A1:B1'); // Supplier (ID, Name)
                $sheet->mergeCells('C1:C2'); // Product (merged across two rows)
                $sheet->mergeCells('D1:I1'); // Quantity (In, Sesi 1, sesi 2, sesi 3, sold, return)
                $sheet->mergeCells('J1:K1'); // Price (Selling, After Tribute)
                $sheet->mergeCells('L1:N1'); // Total (To Church, To Pay)

                // Style merged cells
                $sheet->getStyle('A1:N2')->getAlignment()->setHorizontal('center');
                $sheet->getStyle('A1:N2')->getAlignment()->setVertical('center');
                $sheet->getStyle('A1:N2')->getFont()->setBold(true);

                // Center align all data rows
                $sheet->getStyle("A3:N" . ($rowCounter - 1))->getAlignment()->setVertical('center');
                $sheet->getStyle("A3:A" . ($rowCounter - 1))->getAlignment()->setHorizontal('center');

                // Freeze pane
                $sheet->freezePane('C3');

                // Autosize
                // $sheet->setAutoSize(true);
            },
        ];
    }

    public function columnWidths(): array
    {
        return [
            'B' => 26,
            'C' => 28,
        ];
    }

    // Function
    function checkProduct($id)
    {
        $allowedIds = [1, 2, 3, 4, 5, 147, 148, 149, 150, 151, 152];
        return in_array($id, $allowedIds, true);
    }
}
