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
            ['Supplier', '', 'Product', 'Quantity', '', 'Price', '', 'Total', ''],
            // Second Row (Detailed Headers)
            ['ID', 'Name', '', 'In', 'Out', 'Selling', 'After tribute', 'To Church', 'To Pay']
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
        // dd($supplier);

        foreach ($supplier->product as $product) {
            // dd($product);
            // Calculate quantities and values
            $initialQuantity = $product->initial_quantity;
            $soldQuantity = $product->initial_quantity - $product->stock_quantity;
            // dd($product->product_selling_transaction);
            $sellingPrice = $product->selling_price;
            $returnPrice = $product->return_price;
            $bruto = $sellingPrice * $soldQuantity;
            $net = $bruto - ($bruto * 0.1); // Charity is 10% of bruto

            $rows[] = [
                $firstRow ? $supplier->id : '', // Only show on the first row for this supplier
                $firstRow ? $supplier->name : '', // Only show on the first row for this supplier
                $product->name,
                $initialQuantity,
                $soldQuantity ? $soldQuantity : '0',
                $sellingPrice,
                $returnPrice,
                $bruto ? $bruto : '0',
                $net ? $net : '0',
            ];

            $firstRow = false;
        }

        return $rows;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {

                // Get sheet
                $sheet = $event->sheet->getDelegate();

                // Merge cells for the first row
                $sheet->mergeCells('A1:B1'); // Supplier (ID, Name)
                $sheet->mergeCells('C1:C2'); // Product (merged across two rows)
                $sheet->mergeCells('D1:E1'); // Quantity (In, Out)
                $sheet->mergeCells('F1:G1'); // Price (Selling, After Tribute)
                $sheet->mergeCells('H1:I1'); // Total (To Church, To Pay)

                // Styling merge cels
                $sheet->getStyle('A1:I2')->getAlignment()->setHorizontal('center');
                $sheet->getStyle('A1:I2')->getAlignment()->setVertical('center');
                $sheet->getStyle('A1:I2')->getFont()->setBold(true);

                // Freeze pane
                $sheet->freezePane('A3');
            },
        ];
    }
}
