<?php

namespace App\Exports;

use Carbon\Carbon;
use App\Models\Supplier;
use App\Models\SellingTransaction;
use Maatwebsite\Excel\Events\AfterSheet;
use App\Models\ProductSellingTransaction;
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
        // Generate report for each week of the specified month
        $sheets = [];
        $startOfMonth = Carbon::createFromDate($this->year, $this->month, 1)->startOfMonth();
        $endOfMonth = Carbon::createFromDate($this->year, $this->month, 1)->endOfMonth();

        // Iterate over each week within the month
        for ($date = $startOfMonth->copy()->next(Carbon::SUNDAY); $date->lessThanOrEqualTo($endOfMonth); $date->addWeek()) {
            $sheets[] = new WeeklyReportSheet($date, $this->month, $this->year);
        }

        return $sheets;
    }
}

class WeeklyReportSheet implements FromCollection, WithTitle, WithMapping, WithHeadings, ShouldAutoSize, WithEvents
{
    private $weekStart;
    private $month;
    private $year;

    public function __construct($weekStart, $month, $year)
    {
        $this->weekStart = $weekStart;
        $this->month = $month;
        $this->year = $year;
    }

    public function headings(): array
    {
        return [
            // First Row (Main Headers)
            ['Supplier', '', 'Product', 'Quantity', '', 'Price', '', 'Total', '', ''],
            // Second Row (Detailed Headers)
            ['ID', 'Name', '', 'In', 'Out', 'Selling', 'With 10% Charity', 'Bruto', 'Net(10% Charity)', 'Pay to Vendor']
        ];
    }

    public function title(): string
    {
        return "Week of " . $this->weekStart->format('d M Y');
    }

    public function collection()
    {
        // $data = SellingTransaction::with(['product.supplier', 'product', 'product_selling_transaction'])->get();
        // dd($data->first()->product->first()->supplier);
        return Supplier::with(['product.selling_transaction', 'product.product_selling_transaction' => function ($query) {
            $query->whereBetween('created_at', [$this->weekStart, $this->weekStart->copy()->endOfWeek()]);
        }])->get();
    }

    public function map($supplier): array
    {
        $rows = [];
        $firstRow = true;
        $totalNet = 0;

        // Calculate total net for all products of the supplier before mapping
        foreach ($supplier->product as $product) {
            $soldQuantity = $product->initial_quantity - $product->stock_quantity;
            $bruto = $product->selling_price * $soldQuantity;
            $net = $bruto * 0.9; // Net after 10% charity deduction
            $totalNet += $net;
        }

        foreach ($supplier->product as $index => $product) {
            $initialQuantity = $product->initial_quantity;
            $soldQuantity = $product->initial_quantity - $product->stock_quantity;
            $sellingPrice = $product->selling_price;
            $charityPrice = $sellingPrice * 0.9; // Selling price after 10% charity deduction
            $bruto = $sellingPrice * $soldQuantity;
            $net = $bruto * 0.9; // Net after 10% charity deduction

            $rows[] = [
                $index === 0 ? $supplier->id : '', // Only show on the first row for this supplier
                $index === 0 ? $supplier->name : '', // Only show on the first row for this supplier
                $product->name,
                $initialQuantity ? $initialQuantity : 0,
                $soldQuantity ? $soldQuantity : 0,
                $sellingPrice,
                $charityPrice,
                $bruto,
                $net,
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
                        $sheet->mergeCells("J{$startRow}:J{$endRow}");
                    }

                    $rowCounter += $productCount;
                }

                // Merge cells for the first row
                $sheet->mergeCells('A1:B1'); // Supplier (ID, Name)
                $sheet->mergeCells('C1:C2'); // Product (merged across two rows)
                $sheet->mergeCells('D1:E1'); // Quantity (In, Out)
                $sheet->mergeCells('F1:G1'); // Price (Selling, After Tribute)
                $sheet->mergeCells('H1:J1'); // Total (To Church, To Pay)

                // Styling merge cels
                $sheet->getStyle('A1:J2')->getAlignment()->setHorizontal('center');
                $sheet->getStyle('A1:J2')->getAlignment()->setVertical('center');
                $sheet->getStyle('A1:J2')->getFont()->setBold(true);

                // Center align the "Pay to Vendor" column both vertically and horizontally
                $sheet->getStyle("J3:J{$rowCounter}")->getAlignment()->setHorizontal('right');
                $sheet->getStyle("J3:J{$rowCounter}")->getAlignment()->setVertical('center');

                // Freeze pane
                $sheet->freezePane('A3');
            },
        ];
    }
}
