<?php
$mdFile = 'docs/BUG_REPORT.md';
$content = file_get_contents($mdFile);

$newBugs = <<<MD

### Tambahan dari Deep Scan (2026-08-28)

**🔴 Kritis**
* **Product**: `activateNewPeriod` memory exhaust (query tanpa chunking); `sell_all`, `resetProductQuantities`, `store`, `update` missing DB transactions & `lockForUpdate()`.
* **Category**: `delete` meninggalkan orphan products.
* **Supplier**: `delete` meninggalkan orphan products dan transaksi; `InSupplierProductTransactionController@delete` dan `OutSupplierProductTransactionController@store` missing stock quantity updates (corrupt stock).
* **Selling**: `store` deadlock (lock produk tidak disortir id-nya); `store` cache desync (cache di-decrement sebelum commit); `revert` mengabaikan `lockForUpdate()` untuk update stok; hilangnya DB transactions di `SellingPaymentController` & `ProductSellingTransactionController`.
* **Frontend Hooks**: state desync pada `amountReceived`; duplicate `toast` pada Strict Mode di dalam cart setter; missing check pada saat add item baru ke cart.

**🟠 Tinggi**
* **Product**: `apiGetItem` cache race condition; `auto_generate_barcode` race condition (tidak mengecek tabrakan); `updateIsSelling` missing DB transaction/lock.
* **Supplier**: `updateSupplierProduct` mengupdate array di dalam loop tanpa DB transaction/lock, & mengabaikan parameter `$id`; `OutSupplierProductTransactionController@store` missing `lockForUpdate()`; `SupplierMenuImportController::import` missing DB transaction.
* **Selling**: `store` stale model attribute (decrement DB tanpa mengupdate memory cache); `destroy` menghapus paksa & menghilangkan historis stok; IDOR di `apiGetHistoryByUserID`; `revert` membiarkan cache usang; missing session validation pada `store`/`update`.
* **Frontend Hooks**: `setLoading` unused (loading state macet); `useDataTableSelection.ts` rentan race condition pada bulk actions.

**🟡 Sedang**
* **Product**: `apiSearch` mewajibkan exact match; `delete` tidak meresolve referensi (perlu soft delete); `apiFetchProduct` memunculkan produk yang inactive.
* **Supplier**: `printAllProductBarcode` menghardcode ID (misal `[72, 73]`); `apiAvailableNumbers` missing lock; `InSupplierProductTransactionController@update` melewati cek ownership supplier. Hardcode tahun `2026` di proses import.
* **Selling**: Cache race condition di `store`; hardcode payment ID `1` untuk cash; query tidak dibatasi limit (`get()`/`all()`) rentan memory crash; `SellingPaymentController::store` mengecek permission yang salah.
* **Frontend Hooks**: `handleQuantityChange` memblokir user mengetik string kosong (""); `amountReceived` rentan angka minus/refund bug; form modal reset kedip-kedip (flashing).

**⚪ Rendah**
* Hardcoded eksport format file (`.xlsx`). Hardcoded `QRCODE` format di fungsi cetak barcode. String vs number mismatch pada `total_price` di frontend. Kurang pengecekan null `$transaction->payment`.

MD;

file_put_contents($mdFile, $newBugs, FILE_APPEND);
echo "Appended to BUG_REPORT.md";
