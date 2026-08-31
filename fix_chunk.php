<?php
$file = 'app/Http/Controllers/ProductController.php';
$content = file_get_contents($file);

$oldCode = <<<CODE
                \$activatedBarcodes = Product::where('pending_activation', true)->pluck('barcode');

                Product::where('pending_activation', true)->update([
                    'pending_activation' => false,
                ]);

                foreach (\$activatedBarcodes as \$barcode) {
                    Cache::forget("product_{\$barcode}");
                }
CODE;

$newCode = <<<CODE
                Product::where('pending_activation', true)->chunkById(100, function (\$products) {
                    \$barcodes = \$products->pluck('barcode');
                    
                    Product::whereIn('id', \$products->pluck('id'))->update([
                        'pending_activation' => false,
                    ]);

                    foreach (\$barcodes as \$barcode) {
                        Cache::forget("product_{\$barcode}");
                    }
                });
CODE;

$content = str_replace($oldCode, $newCode, $content);
file_put_contents($file, $content);
echo "Replaced in $file\n";
