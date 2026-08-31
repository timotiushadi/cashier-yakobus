<?php
$file = 'app/Http/Controllers/ProductController.php';
$content = file_get_contents($file);

// Fix update()
$oldUpdate = <<<CODE
            // Update product
            \$id->update([
                'category_id' => \$validated['category_id'],
                'name' => \$validated['name'],
                'selling_price' => \$validated['selling_price'],
                'stock_quantity' => \$validated['stock_quantity'],
                'initial_quantity' => \$validated['initial_quantity'],
                'return_price' => \$validated['return_price'],
                'barcode_quota' => \$validated['barcode_quota'],
            ]);
CODE;
$newUpdate = <<<CODE
            // Update product safely
            DB::transaction(function () use (\$id, \$validated) {
                // Lock row
                \$lockedProduct = Product::where('id', \$id->id)->lockForUpdate()->first();
                \$lockedProduct->update([
                    'category_id' => \$validated['category_id'],
                    'name' => \$validated['name'],
                    'selling_price' => \$validated['selling_price'],
                    'stock_quantity' => \$validated['stock_quantity'],
                    'initial_quantity' => \$validated['initial_quantity'],
                    'return_price' => \$validated['return_price'],
                    'barcode_quota' => \$validated['barcode_quota'],
                ]);
            });
CODE;
$content = str_replace($oldUpdate, $newUpdate, $content);

// Fix delete()
$oldDelete = <<<CODE
        try {
            // Attempt to delete the product
            \$id->forceDelete();
CODE;
$newDelete = <<<CODE
        try {
            // Attempt to delete the product
            DB::transaction(function () use (\$id) {
                // We should technically soft delete or handle relations.
                // Assuming forceDelete is intended, wrap in transaction.
                \$id->forceDelete();
            });
CODE;
$content = str_replace($oldDelete, $newDelete, $content);

// Fix sell_all()
$oldSellAll = <<<CODE
            // Check if any products are currently for sale
            if (Product::where('is_selling', true)->exists()) {
                try {
                    // Update all products to not for sale
                    Product::where('is_selling', true)->update(['is_selling' => false]);
CODE;
$newSellAll = <<<CODE
            // Check if any products are currently for sale
            if (Product::where('is_selling', true)->exists()) {
                try {
                    // Update all products to not for sale safely
                    DB::transaction(function () {
                        // Because this updates all, locking everything could be heavy,
                        // but wrapping in a transaction ensures atomic update.
                        Product::where('is_selling', true)->update(['is_selling' => false]);
                    });
CODE;
$content = str_replace($oldSellAll, $newSellAll, $content);

$oldSellAll2 = <<<CODE
            // Check if any products are not for sale but have stock available
            if (Product::where('is_selling', false)
                // ->where('stock_quantity', '>', 0)
                ->exists()
            ) {
                try {
                    // Update all products with stock to for sale
                    Product::where('is_selling', false)
                        // ->where('stock_quantity', '>', 0)
                        ->update(['is_selling' => true]);
CODE;
$newSellAll2 = <<<CODE
            // Check if any products are not for sale but have stock available
            if (Product::where('is_selling', false)
                // ->where('stock_quantity', '>', 0)
                ->exists()
            ) {
                try {
                    // Update all products with stock to for sale safely
                    DB::transaction(function () {
                        Product::where('is_selling', false)
                            // ->where('stock_quantity', '>', 0)
                            ->update(['is_selling' => true]);
                    });
CODE;
$content = str_replace($oldSellAll2, $newSellAll2, $content);

// Fix resetProductQuantities()
$oldReset = <<<CODE
            // Step 2: Reset stock_quantity and initial_quantity to 0
            Product::whereHas('supplier', function(\$q) use (\$year) {
                \$q->where('year', \$year);
            })->update([
                'stock_quantity' => 0,
                'initial_quantity' => 0,
            ]);
CODE;
$newReset = <<<CODE
            // Step 2: Reset stock_quantity and initial_quantity to 0 safely
            DB::transaction(function () use (\$year) {
                Product::whereHas('supplier', function(\$q) use (\$year) {
                    \$q->where('year', \$year);
                })->update([
                    'stock_quantity' => 0,
                    'initial_quantity' => 0,
                ]);
            });
CODE;
$content = str_replace($oldReset, $newReset, $content);

file_put_contents($file, $content);
echo "Replaced in $file\n";
