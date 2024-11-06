<?php

namespace App\Exports;

use Carbon\Carbon;
use App\Models\Supplier;
use Maatwebsite\Excel\Events\AfterSheet;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithEvents;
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
    private $month;
    private $year;
    private $createdAt;
    private $weekNumber;

    public function __construct($weekStart, $month, $year, $weekNumber)
    {
        $this->weekStart = $weekStart;
        $this->month = $month;
        $this->year = $year;
        $this->weekNumber = $weekNumber;
        $this->createdAt = Carbon::now()->format('d-m-Y H:i:s'); // Set the report generation timestamp
        // dd($this->month, $this->year);
    }

    public function headings(): array
    {
        return [
            // First Row (Main Headers)
            ['Supplier', '', 'Product', 'Quantity', '', '', 'Price', '', 'Total', '', ''],
            // Second Row (Detailed Headers)
            ['ID', 'Name', '', 'In', 'Out', 'Return', 'Selling', '-10%', 'Bruto', 'Net(10% Charity)', 'Pay to Vendor']
        ];
    }

    public function title(): string
    {
        return "Minggu " . $this->weekNumber . " Bulan " . $this->month . " Tahun " . $this->year;
    }

    public function collection()
    {
        $data = Supplier::with(['product.selling_transaction', 'product.product_selling_transaction' => function ($query) {
            $query->whereBetween('created_at', [$this->weekStart, $this->weekStart->copy()->endOfWeek()]);
        }])->get();
        // dd($data);
        return $data;


        // // Using Eloquent to retrieve the selling transactions, their related products, and suppliers within the specified month and year
        // $startOfMonth = Carbon::create($this->year, $this->month, 1)->startOfMonth();
        // $endOfMonth = Carbon::create($this->year, $this->month, 1)->endOfMonth();

        // // Retrieve suppliers who have products with transactions within the specific month
        // return Supplier::whereHas('product.product_selling_transaction', function ($query) use ($startOfMonth, $endOfMonth) {
        //     $query->whereBetween('created_at', [$startOfMonth, $endOfMonth]);
        // })
        //     ->with(['product' => function ($productQuery) use ($startOfMonth, $endOfMonth) {
        //         $productQuery->with(['product_selling_transaction' => function ($transactionQuery) use ($startOfMonth, $endOfMonth) {
        //             $transactionQuery->whereBetween('created_at', [$startOfMonth, $endOfMonth]);
        //         }]);
        //     }])
        //     ->get();
    }

    public function map($supplier): array
    {
        $rows = [];
        $totalNet = 0;

        // Calculate total net for all products of the supplier before mapping
        foreach ($supplier->product as $product) {
            $soldQuantity = $product->product_selling_transaction->sum('quantity');
            $bruto = $product->selling_price * $soldQuantity;
            $net = $bruto * 0.9; // Net after 10% charity deduction
            $totalNet += $net;
        }

        foreach ($supplier->product as $index => $product) {
            $initialQuantity = $product->initial_quantity;
            $soldQuantity = $product->product_selling_transaction->sum('quantity');
            $sellingPrice = $product->selling_price;
            $return_price = $product->return_price;
            $returnQuantity = $initialQuantity - $soldQuantity;

            // Add row for each product
            $rows[] = [
                $index === 0 ? $supplier->id : '', // Only show on the first row for this supplier
                $index === 0 ? $supplier->name : '', // Only show on the first row for this supplier
                $product->name,
                $initialQuantity ? $initialQuantity : '0',
                $soldQuantity ? $soldQuantity : '0',
                $returnQuantity ? $returnQuantity : '0',
                $sellingPrice,
                $return_price,
                $bruto ? $bruto : '0',
                $net ? $net : '0',
                $index === 0 ? $totalNet : '', // Only show the total net (Pay to Vendor) on the first row for the supplier
            ];
        }

        return $rows;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {

                // Get sheet
                $sheet = $event->sheet->getDelegate();
                $suppliers = Supplier::withCount('product')->get();
                // dd($suppliers);
                $rowCounter = 3; // Start after the heading rows

                foreach ($suppliers as $supplier) {
                    $productCount = $supplier->product_count;

                    if ($productCount > 1) {
                        // Merge cells for "Pay to Vendor" column vertically for each supplier
                        $startRow = $rowCounter;
                        $endRow = $rowCounter + $productCount - 1;
                        $sheet->mergeCells("A{$startRow}:A{$endRow}");
                        $sheet->mergeCells("B{$startRow}:B{$endRow}");
                        $sheet->mergeCells("K{$startRow}:K{$endRow}");
                    }

                    $rowCounter += $productCount;
                }

                // Add two rows gap after last data row
                // $rowCounter += 2;

                // Add "Created At" row
                // $sheet->setCellValue("B{$rowCounter}", 'Created At: ' . $this->createdAt);
                // $sheet->setCellValue("B{$rowCounter}", $this->createdAt);
                // $sheet->mergeCells("A{$rowCounter}:B{$rowCounter}");

                // Merge cells for the first row
                $sheet->mergeCells('A1:B1'); // Supplier (ID, Name)
                $sheet->mergeCells('C1:C2'); // Product (merged across two rows)
                $sheet->mergeCells('D1:F1'); // Quantity (In, Out)
                $sheet->mergeCells('G1:H1'); // Price (Selling, After Tribute)
                $sheet->mergeCells('I1:K1'); // Total (To Church, To Pay)

                // Styling merge cels
                $sheet->getStyle('A1:K2')->getAlignment()->setHorizontal('center');
                $sheet->getStyle('A1:K2')->getAlignment()->setVertical('center');
                $sheet->getStyle('A1:K2')->getFont()->setBold(true);

                // Center align all column both vertically and horizontally
                $sheet->getStyle("A3:K" . ($rowCounter - 1))->getAlignment()->setHorizontal('center');
                $sheet->getStyle("A3:K" . ($rowCounter - 1))->getAlignment()->setVertical('center');
                // dd($rowCounter);

                // Freeze pane
                $sheet->freezePane('A3');
            },
        ];
    }
}
