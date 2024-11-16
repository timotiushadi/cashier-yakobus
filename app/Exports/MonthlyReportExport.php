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
        $startOfMonth = Carbon::createFromDate($this->year, $this->month, 1)->startOfMonth();
        $endOfMonth = Carbon::createFromDate($this->year, $this->month, 1)->endOfMonth();

        // Set date to the first Sunday on or after the start of the month
        $date = $startOfMonth->copy();
        if (!$date->isSunday()) {
            $date = $date->next(Carbon::SUNDAY);
        }

        // Initialize the week counter
        $weekCounter = 1;

        // Iterate over each week (Sunday) within the month
        while ($date->lessThanOrEqualTo($endOfMonth)) {
            $sheets[] = new WeeklyReportSheet($date, $this->month, $this->year, $weekCounter);
            $weekCounter++;
            $date->addWeek(); // Move to the next Sunday
        }

        return $sheets;
    }
}

class WeeklyReportSheet implements FromCollection, WithTitle, WithMapping, WithHeadings, ShouldAutoSize, WithEvents
{
    private $weekStart;
    private $weekEnd;
    private $month;
    private $year;
    private $createdAt;
    private $weekNumber;

    public function __construct($weekStart, $month, $year, $weekNumber)
    {
        $this->weekStart = $weekStart;
        $this->weekEnd = $weekStart->copy()->endOfWeek();
        $this->month = $month;
        $this->year = $year;
        $this->weekNumber = $weekNumber;
    }

    public function headings(): array
    {
        return [
            // First Row (Main Headers)
            ['Supplier', '', 'Product', 'Quantity', '', '', '', '', 'Price', '', 'Total', '', ''],
            // Second Row (Detailed Headers)
            ['ID', 'Name', '', 'In', 'Sesi-1', 'Sesi-2', 'Sesi-3', 'Return', 'Selling', '-10%', 'Bruto', 'Net(10% Charity)', 'Pay to Vendor']
        ];
    }

    public function title(): string
    {
        return "Minggu " . $this->weekNumber . " Bulan " . $this->month . " Tahun " . $this->year;
    }

    public function collection()
    {
        // Define the start and end of the month based on user input (year and month)
        $startOfMonth = Carbon::create($this->year, $this->month, 1)->startOfMonth();
        $endOfMonth = Carbon::create($this->year, $this->month, 1)->endOfMonth();

        // Retrieve supplier data with related products and transactions for the specified month
        $suppliers = Supplier::with(['product' => function ($productQuery) use ($startOfMonth, $endOfMonth) {
            $productQuery->with([
                'product_selling_transaction' => function ($transactionQuery) use ($startOfMonth, $endOfMonth) {
                    $transactionQuery->whereBetween('created_at', [$startOfMonth, $endOfMonth])
                        ->with('selling_transaction'); // Include selling_transaction within product_selling_transaction
                }
            ]);
        }])->get();

        return $suppliers;


        // Define the start and end of the week based on the $weekStart date
        // $startOfWeek = $this->weekStart->copy()->startOfWeek(Carbon::SUNDAY);
        // $endOfWeek = $this->weekStart->copy()->endOfWeek(Carbon::SATURDAY);

        // // Retrieve supplier data with related product and transactions for the specified week
        // $suppliers = Supplier::with(['product' => function ($productQuery) use ($startOfWeek, $endOfWeek) {
        //     $productQuery->with(['product_selling_transaction' => function ($transactionQuery) use ($startOfWeek, $endOfWeek) {
        //         $transactionQuery->whereBetween('created_at', [$startOfWeek, $endOfWeek]);
        //     }]);
        // }])->get();

        // return $suppliers;
    }

    public function map($supplier): array
    {
        $rows = [];
        $totalNet = 0;

        foreach ($supplier->product as $index => $product) {
            // Initialize session quantities
            $sessionQuantities = [
                1 => 0, // Session 1
                2 => 0, // Session 2
                3 => 0  // Session 3
            ];

            // Loop through each product_selling_transaction and categorize quantities by session
            foreach ($product->product_selling_transaction as $transaction) {
                $sessionId = $transaction->selling_transaction->session_id;
                $quantity = $transaction->quantity;

                // Add quantity to the respective session
                if (array_key_exists($sessionId, $sessionQuantities)) {
                    $sessionQuantities[$sessionId] += $quantity;
                }
            }

            // Calculate total sold quantity and financials
            $soldQuantity = array_sum($sessionQuantities);
            $bruto = $product->selling_price * $soldQuantity;
            $net = $bruto * 0.9; // Net after 10% charity deduction
            $totalNet += $net;

            $rows[] = [
                $index === 0 ? $supplier->id : '', // Only show on the first row for this supplier
                $index === 0 ? $supplier->name : '', // Only show on the first row for this supplier
                $product->name, // Product Name
                $product->initial_quantity, // Product Initial Quantity (In)
                $sessionQuantities[1] ? $sessionQuantities[1] : '0', // Quantity for Session 1
                $sessionQuantities[2] ? $sessionQuantities[2] : '0', // Quantity for Session 2
                $sessionQuantities[3] ? $sessionQuantities[3] : '0', // Quantity for Session 3
                $product->initial_quantity - $soldQuantity, // Return Quantity
                $product->selling_price, // Selling Price
                $product->return_price, // Price after 10% deduction (-10%)
                $bruto ? $bruto : '0', // Bruto
                $net ? $net : '0', // Net after 10% charity deduction
                ($index === count($supplier->product) - 1) ? $totalNet : '' // Set totalNet only on the last row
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
                        $sheet->getStyle("A{$endRow}:M{$endRow}")->applyFromArray([
                            'borders' => [
                                'bottom' => [
                                    'borderStyle' => Border::BORDER_MEDIUM,
                                    'color' => ['argb' => '000000'],
                                ],
                            ],
                        ]);
                        $sheet->getStyle("M{$endRow}")->applyFromArray([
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
                $sheet->mergeCells('D1:H1'); // Quantity (In, Sesi 1, sesi 2, sesi 3, return)
                $sheet->mergeCells('I1:J1'); // Price (Selling, After Tribute)
                $sheet->mergeCells('K1:M1'); // Total (To Church, To Pay)

                // Style merged cells
                $sheet->getStyle('A1:M2')->getAlignment()->setHorizontal('center');
                $sheet->getStyle('A1:M2')->getAlignment()->setVertical('center');
                $sheet->getStyle('A1:M2')->getFont()->setBold(true);

                // Center align all data rows
                $sheet->getStyle("A3:M" . ($rowCounter - 1))->getAlignment()->setHorizontal('center');
                $sheet->getStyle("A3:M" . ($rowCounter - 1))->getAlignment()->setVertical('center');

                // Freeze pane
                $sheet->freezePane('A3');
            },
        ];
    }
}
