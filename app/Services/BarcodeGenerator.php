<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Support\Facades\Log;

class BarcodeGenerator
{
    /**
     * Generate the next sequential barcode for a given supplier no/year.
     *
     * Format: [yearPrefix][yearSuffix][supplierNo(2d)][sequence(3d)]
     */
    public function generate($supplierNo, $supplierYear): string
    {
        try {
            // Year prefix starts at 1 for 2025 (2025→1, 2026→2, etc.)
            $yearPrefix = max(1, $supplierYear - 2024);

            // Last two digits of year (e.g. 2026 -> 26)
            $yearSuffix = substr($supplierYear, -2);

            // Find last product for the given supplier number
            $lastProduct = Product::whereHas('supplier', function ($query) use ($supplierNo, $supplierYear) {
                $query->where('year', $supplierYear)->
                        where('no', $supplierNo);
            })
                ->orderBy('id', 'desc')
                ->first();

            // Determine next sequence
            $nextSequence = $lastProduct
                ? intval(substr($lastProduct->barcode, -3)) + 1
                : 1;

            $barcode = sprintf('%d%s%02d%03d', $yearPrefix, $yearSuffix, $supplierNo, $nextSequence);

            Log::info("Generated barcode for supplier ID {$supplierNo} ({$supplierYear}): {$barcode}");

            return $barcode;
        } catch (\Throwable $e) {
            Log::error("Error generating barcode for supplier ID {$supplierNo}: {$e->getMessage()}");
            throw new \Exception('Failed to generate barcode. Please try again.');
        }
    }
}
