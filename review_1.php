<?php
$mdFile = 'docs/BUG_REPORT.md';
$lines = file($mdFile);
$newLines = [];
foreach ($lines as $line) {
    if (str_contains($line, '**Product**: `activateNewPeriod` memory exhaust (query tanpa chunking)')) {
        $newLines[] = $line;
        $newLines[] = <<<MD
  - **Lokasi:** `app/Http/Controllers/ProductController.php` method `activateNewPeriod`
  - **Flow:** Memanggil `Product::where(...)->get()` (atau serupa) lalu melooping koleksi besar tersebut di memori tanpa chunking.
  - **Dampak:** Memori PHP habis (Out of Memory) jika jumlah produk mencapai puluhan ribu (seperti di server prod). Fitur transisi periode tahunan crash/gagal.
  - **Saran:** Gunakan `->chunkById(100, function(...) { ... })` di dalam transaksi atau query mass-update jika memungkinkan.

MD;
    } else {
        $newLines[] = $line;
    }
}
file_put_contents($mdFile, implode("", $newLines));
