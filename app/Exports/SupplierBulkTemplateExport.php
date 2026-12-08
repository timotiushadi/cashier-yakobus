<?php

namespace App\Exports;

use App\Models\Supplier;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class SupplierBulkTemplateExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize
{
    private int $sourceYear;

    public function __construct(?int $sourceYear = null)
    {
        $this->sourceYear = $sourceYear ?? now()->year;
    }

    public function collection()
    {
        return Supplier::where('year', $this->sourceYear)
            ->orderBy('no')
            ->get();
    }

    public function headings(): array
    {
        return [
            'no',
            'nama',
            'kontak',
            'alamat',
            'charity_rate',
            'no_rekening_bca',
            'nama_rekening_bca',
        ];
    }

    public function map($supplier): array
    {
        return [
            $supplier->no,
            $supplier->name,
            $supplier->contact,
            $supplier->address,
            $supplier->charity_rate,
            $supplier->bca_account_number ?? '',
            $supplier->bca_account_name ?? '',
        ];
    }
}
