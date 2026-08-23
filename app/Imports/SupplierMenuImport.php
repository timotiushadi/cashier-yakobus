<?php

namespace App\Imports;

use Maatwebsite\Excel\Concerns\WithHeadingRow;

/**
 * Parses the multi-vendor "nama vendor, menu, jenis, harga" menu file.
 * Pure parsing only - no DB writes here. Excel::toCollection() applies
 * WithHeadingRow and returns the shaped rows directly to the caller.
 */
class SupplierMenuImport implements WithHeadingRow
{
    public function headingRow(): int
    {
        return 1;
    }
}
