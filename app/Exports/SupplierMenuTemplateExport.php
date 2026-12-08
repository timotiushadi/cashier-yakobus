<?php

namespace App\Exports;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Supplier;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Cell\DataValidation;

/**
 * Template export for the periodic menu/price update: every existing
 * (vendor, item) pair is pre-filled so staff never re-type names that
 * already exist in the system - that's what was causing the vendor/item
 * name mismatches. Vendor and category columns also get an Excel dropdown
 * (sourced from a hidden "Referensi" sheet) so new rows staff add by hand
 * still can't typo a vendor/category name.
 */
class SupplierMenuTemplateExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithEvents
{
    private const EXTRA_ROWS = 30;
    private int $year;

    public function __construct(?int $year = null)
    {
        $this->year = $year ?? now()->year;
    }

    public function collection()
    {
        return Product::with(['supplier', 'product_category'])
            ->whereHas('supplier', fn ($query) => $query->where('year', $this->year))
            ->get()
            ->sortBy(fn ($product) => sprintf('%05d-%s', $product->supplier->no ?? 0, $product->name))
            ->values();
    }

    public function headings(): array
    {
        return ['no vendor', 'nama vendor', 'menu', 'jenis', 'harga'];
    }

    public function map($product): array
    {
        return [
            $product->supplier->no ?? '',
            $product->supplier->name ?? '',
            $product->name,
            optional($product->product_category)->name ?? '',
            $product->selling_price,
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $spreadsheet = $sheet->getParent();

                $lastDataRow = max(1, $sheet->getHighestRow());
                $lastRow = $lastDataRow + self::EXTRA_ROWS;

                // Reference sheet: dropdown sources for vendor & category columns.
                $refSheet = $spreadsheet->createSheet();
                $refSheet->setTitle('Referensi');

                $supplierNames = Supplier::where('year', $this->year)->orderBy('name')->pluck('name')->unique()->values();
                $categoryNames = ProductCategory::orderBy('name')->pluck('name')->values();

                foreach ($supplierNames as $i => $name) {
                    $refSheet->setCellValue('A' . ($i + 1), $name);
                }
                foreach ($categoryNames as $i => $name) {
                    $refSheet->setCellValue('B' . ($i + 1), $name);
                }

                $vendorRange = "Referensi!\$A\$1:\$A\$" . max(1, $supplierNames->count());
                $categoryRange = "Referensi!\$B\$1:\$B\$" . max(1, $categoryNames->count());

                $vendorValidation = new DataValidation();
                $vendorValidation->setType(DataValidation::TYPE_LIST);
                $vendorValidation->setErrorStyle(DataValidation::STYLE_STOP);
                $vendorValidation->setAllowBlank(true);
                $vendorValidation->setShowDropDown(true);
                $vendorValidation->setShowErrorMessage(true);
                $vendorValidation->setErrorTitle('Vendor tidak dikenal');
                $vendorValidation->setError('Pilih nama vendor dari daftar dropdown.');
                $vendorValidation->setFormula1($vendorRange);

                $categoryValidation = new DataValidation();
                $categoryValidation->setType(DataValidation::TYPE_LIST);
                $categoryValidation->setErrorStyle(DataValidation::STYLE_STOP);
                $categoryValidation->setAllowBlank(true);
                $categoryValidation->setShowDropDown(true);
                $categoryValidation->setShowErrorMessage(true);
                $categoryValidation->setErrorTitle('Kategori tidak dikenal');
                $categoryValidation->setError('Pilih kategori dari daftar dropdown.');
                $categoryValidation->setFormula1($categoryRange);

                for ($row = 2; $row <= $lastRow; $row++) {
                    $sheet->getCell("B{$row}")->setDataValidation(clone $vendorValidation);
                    $sheet->getCell("D{$row}")->setDataValidation(clone $categoryValidation);
                }

                $sheet->freezePane('A2');
            },
        ];
    }
}
