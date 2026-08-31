### Kritis

**Product & Category**
* `ProductController::store` & `update`: No `DB::transaction()` around `ProductCategory::firstOrCreate` and Product insert/update.
* `ProductController::delete`: Missing dependency check. Deleting product leaves orphans in `ProductSellingTransaction`, `InSupplierProductTransaction`, `OutSupplierProductTransaction`. Need soft deletes or cascade.
* `ProductCategoryController::delete`: Missing dependency check. Deleting category orphans products.

**Supplier & Stock Movement**
* `InSupplierProductTransactionController::store` & `delete`: Missing `DB::transaction()` and `lockForUpdate()` on product stock update. Race conditions.
* `OutSupplierProductTransactionController::store` & `delete`: Missing `DB::transaction()` and `lockForUpdate()` on product stock update. Race conditions.
* `OutSupplierProductTransactionController::store`: No check if stock sufficient before deduction. Can cause negative stock.

**Selling Transactions**
* `SellingPaymentController::store`: Missing `DB::transaction()` for updating `SellingTransaction`, inserting `SellingPayment`, creating `SellingSession`.
* `SellingPaymentController::store`: Missing `lockForUpdate()` on `SellingTransaction`. Concurrent payments bypass validation.
* `SellingTransactionController::delete`: Deletes transaction but does not restore product stock. Stock permanently lost.
* `ProductSellingTransactionController::store`, `update`, `delete`: Missing `DB::transaction()` and `lockForUpdate()` on product stock updates. Race conditions.

**Frontend Hooks**
* `useSellingLogic.ts` (Missing or not found in scan): Critical selling state machine not implemented in standard hooks directory.

### Tinggi

**Product**
* `ProductController::store`: `auto_generate_barcode` logic creates random 12-digit string without checking DB for collisions. Race condition.

**Supplier**
* `SupplierController::delete`: Missing dependency check. Deletes supplier, leaving orphan rows in products and transactions.
* `SupplierMenuImportController::import`: Missing `DB::transaction()`. Partial imports happen if a row fails mid-process.

**Selling Transactions**
* `ProductSellingTransactionController::store` & `update`: No check if stock sufficient before deduction. Can cause negative stock.
* `SellingTransactionController::store` & `update`: No validation if `selling_session_id` is currently open or valid for user.

**Frontend Hooks**
* `useDataTableSelection.ts` / `usePermission.ts`: No race condition checks or locking when bulk selecting/acting.

### Sedang

**Product**
* `ProductController::apiSearch`: Exact match only for name/barcode. Poor UX for partial matches.

**Supplier**
* `SupplierMenuImportController::import`: Hardcodes year `'2026'` for `$data_suplier['year']`.

**Selling Transactions**
* `SellingPaymentController::store`: Checks `can:access backsite` instead of specific payment permission.

**Frontend Hooks**
* `useFormModal.ts`: State reset timing might cause form data flashing on submit.

### Rendah

**General**
* `ProductController::exportExcel`, `ProductCategoryController::exportExcel`, `SellingPaymentController::exportExcel`, `SellingTransactionController::exportExcel`: Hardcoded extensions/formats.
* `ProductController::update`: `firstOrCreate` on category is case-sensitive, might duplicate logically identical categories.
* `SupplierMenuImportController::import`: Skips empty supplier names silently without user feedback.
* `SellingPaymentController::printReceipt`: No null check for `$transaction->payment`. 500 error if missing.
* `useFormModal.ts`: Hardcoded default modal sizes instead of responsive defaults.

### New Findings from Deep Scan

#### Product Controllers
* **Kritis**: `activateNewPeriod` missing chunking. `pluck` into `foreach` exhausts memory.
* **Kritis**: `sell_all` missing DB transaction. `exists()` then `update()` causes race condition.
* **Kritis**: `resetProductQuantities` missing DB transaction. Read then update causes race condition.
* **Tinggi**: `apiGetItem` missing atomic lock. `Cache::get` then `put` causes race condition.
* **Tinggi**: `update` missing DB transaction and `lockForUpdate()`.
* **Tinggi**: `updateIsSelling` missing DB transaction and `lockForUpdate()`.
* **Sedang**: `delete` incomplete deletion. `forceDelete()` leaves orphan related records. Missing DB transaction.
* **Sedang**: `apiFetchProduct` missing validation. No `pending_activation` check returns inactive products.
* **Rendah**: `printSellingProductBarcode` nested loop. Consumes high memory.
* **Rendah**: `printBarcodeFixedQuantity` repeated identical PNG string in array. Wastes memory.
* **Rendah**: `printMultiBarcode` / `printBarcodeFixedQuantity` hardcoded values `'QRCODE,H'`, `'QRCODE'`, `'C128'`.

#### Supplier Controllers
* **Kritis**: `SupplierController@delete` force deletes supplier. Ignores child relations. Leaves orphaned products.
* **Kritis**: `InSupplierProductTransactionController@delete` force deletes transaction. Skips product quantity revert. Corrupts stock.
* **Kritis**: `OutSupplierProductTransactionController@store` saves out-transaction. Skips `stock_quantity` deduction on Product. Corrupts stock.
* **Tinggi**: `SupplierController@updateSupplierProduct` updates array in loop. Missing DB transaction. Error leaves partial update.
* **Tinggi**: `SupplierController@updateSupplierProduct` ignores `Product $id` route parameter. Uses payload array instead. Logic mismatch.
* **Tinggi**: `SupplierController@updateSupplierProduct` updates stock. Missing `lockForUpdate()`. Concurrent edits overwrite stock.
* **Tinggi**: `OutSupplierProductTransactionController@store` calls `updateOrCreate`. Missing `lockForUpdate()`. Concurrent requests crash.
* **Tinggi**: `SupplierController@store` returns JSON. Inertia expects redirect. Breaks form submission flow.
* **Sedang**: `SupplierController@printAllProductBarcode` filters IDs. Uses hardcoded `[72, 73]`. Breaks on DB change.
* **Sedang**: `SupplierController@apiAvailableNumbers` reads numbers. Missing lock. Admins see same available numbers.
* **Sedang**: `InSupplierProductTransactionController@update` processes item. Skips supplier ownership check. Mixes supplier stock.
* **Rendah**: `SupplierController@edit` binds model to `$id`. Variable name confusing.
* **Rendah**: `OutSupplierProductTransactionController@store` sets declaration fallback. Uses hardcoded `'-'`.

#### Selling Controllers
* **Kritis**: `store` deadlock. Product locks use client array order. Concurrent carts with same items in reverse order block forever.
* **Kritis**: `store` cache desync. Cache decrements before DB commit. DB rollback leaves cache permanently wrong.
* **Kritis**: `revert` race condition. Stock increment ignores `lockForUpdate()`. Concurrent sales overwrite stock.
* **Tinggi**: `store` stale model attribute. `decrement()` updates DB but not model memory. `Cache::put` saves old pre-decrement stock.
* **Tinggi**: `destroy` stock lost. `forceDelete()` kills transaction. Stock not restored. Child records orphan.
* **Tinggi**: `apiGetHistoryByUserID` IDOR. Filters by `$request->user_id`. Malicious user views others' data.
* **Tinggi**: `revert` stale cache. DB stock restores. Cache stock stays low.
* **Sedang**: `store` cache race condition. `Cache::get` check separates from `put`. Concurrent requests cause lost updates.
* **Sedang**: `store` hardcoded payment ID. `$paymentMethod == 1` assumes 1 is always Cash.
* **Sedang**: Unbounded queries. `apiGetHistoryByUserID`, `apiGetList`, and `index` use `get()`/`all()`. Huge data causes memory crash.
* **Rendah**: `export` unvalidated types. `$request->month` and `year` skip validation. Strings break date logic.
* **Rendah**: `store` hardcoded TTL. Cache put uses literal `10`.

#### Frontend Hooks
* **Kritis**: `toast` side effect. Executes inside `setCart` callback in `addToCart`. React Strict Mode runs setters twice, causes duplicate toasts.
* **Kritis**: Stock validation missing. `addToCart` appends new item (`!existing`) with `quantity: 1`. Bypasses stock check if product added from list.
* **Kritis**: State desync. `amountReceived` keeps old value when cart changes after non-cash payment select. Causes payment mismatch.
* **Tinggi**: `setLoading` setter unused. Omitted in `fetchProducts` and `fetchProductDetails`. UI loading state fails to trigger.
* **Sedang**: Fallback logic strict. `Number(quantity) || 1` in `handleQuantityChange` blocks empty string. User cannot clear input field to retype.
* **Sedang**: Refund calculation unbounded. `amountReceived - totalPayment` yields negative values. UI shows negative change on underpay.
* **Rendah**: Inconsistent type assignment. `addToCart` sets initial `total_price` to raw `product.selling_price`. Creates string vs number mismatch.
