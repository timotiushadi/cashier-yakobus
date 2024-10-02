<?php

use Carbon\Carbon;
use Inertia\Inertia;
use App\Models\Product;
use Mike42\Escpos\Printer;
use Illuminate\Http\Request;
use Mike42\Escpos\EscposImage;
use Illuminate\Support\Facades\Route;

use Illuminate\Foundation\Application;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductSellingTransactionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SellingSessionController;
use App\Http\Controllers\SellingTransactionController;
use App\Http\Controllers\SupplierController;
use App\Models\SellingTransaction;
use Mike42\Escpos\PrintConnectors\FilePrintConnector;
use Mike42\Escpos\PrintConnectors\WindowsPrintConnector;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::prefix('/frontsite')->name('frontsite.')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/selling')->name('selling.')->group(function () {
        Route::prefix('/product')->name('product.')->group(function () {
            Route::get('/index', [ProductSellingTransactionController::class, 'index'])->name('index');
            Route::post('/store', [ProductSellingTransactionController::class, 'store'])->name('store');
        });
    });
});

Route::prefix('/backsite')->name('backsite.')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/product')->name('product.')->group(function () {
        Route::get('/index', [ProductController::class, 'index'])->name('index');
        Route::get('/create', [ProductController::class, 'create'])->name('create');
        Route::post('/store', [ProductController::class, 'store'])->name('store');
        Route::get('/edit/{id}', [ProductController::class, 'edit'])->name('edit');
        Route::patch('/update/{id}', [ProductController::class, 'update'])->name('update');
        Route::delete('/delete/{id}', [ProductController::class, 'delete'])->name('delete');
        Route::prefix('/print')->name('print.')->group(function () {
            Route::prefix('/barcode')->name('barcode.')->group(function () {
                Route::get('/single/{id}', [ProductController::class, 'printSingleBarcode'])->name('single');
                Route::get('/multi/{id}', [ProductController::class, 'printMultiBarcode'])->name('multi');
            });
        });
    });

    Route::prefix('/session')->name('session.')->group(function () {
        Route::get('/index', [SellingSessionController::class, 'index'])->name('index');
        Route::get('/create', [SellingSessionController::class, 'create'])->name('create');
        Route::post('/store', [SellingSessionController::class, 'store'])->name('store');
        Route::get('/edit/{id}', [SellingSessionController::class, 'edit'])->name('edit');
        Route::patch('/update/{id}', [SellingSessionController::class, 'update'])->name('update');
        Route::delete('/delete/{id}', [SellingSessionController::class, 'delete'])->name('delete');
    });

    Route::prefix('/transaction')->name('transaction.')->group(function () {
        Route::prefix('/selling')->name('selling.')->group(function () {
            Route::prefix('/product')->name('product.')->group(function () {
                Route::get('/index', [SellingTransactionController::class, 'index'])->name('index');
                Route::get('/print', [SellingTransactionController::class, 'print'])->name('print');
            });
        });
    });

    Route::prefix('/supplier')->name('supplier.')->group(function () {
        Route::get('/index', [SupplierController::class, 'index'])->name('index');
        Route::get('/create', [SupplierController::class, 'create'])->name('create');
        Route::post('/store', [SupplierController::class, 'store'])->name('store');
        Route::get('/edit/{id}', [SupplierController::class, 'edit'])->name('edit');
        Route::patch('/update/{id}', [SupplierController::class, 'update'])->name('update');
        Route::delete('/delete/{id}', [SupplierController::class, 'delete'])->name('delete');
    });
});

Route::prefix('/test')->name('test.')->group(function () {
    Route::prefix('/printer')->name('printer.')->group(function () {
        Route::get('/index', function (Request $request) {
            try {
                class item
                {
                    private $name;
                    private $price;
                    private $rupiahSign;

                    public function __construct($name = '', $price = '', $rupiahSign = false)
                    {
                        $this->name = $name;
                        $this->price = $price;
                        $this->rupiahSign = $rupiahSign;
                    }

                    public function __toString()
                    {
                        $rightCols = 35;
                        $leftCols = 38;

                        if ($this->rupiahSign) {
                            $leftCols = $leftCols / 2 - $rightCols / 2;
                        }

                        $left = str_pad($this->name, $leftCols);
                        $sign = ($this->rupiahSign ? 'Rp ' : '');
                        $right = str_pad($sign . $this->price, $rightCols, ' ', STR_PAD_LEFT);

                        return "$left$right\n";
                    }
                }

                function formatRupiah($value)
                {
                    // Format the number using Indonesian locale and currency IDR
                    $formattedValue = number_format($value, 0, ',', '.');

                    // Return the formatted value with "Rp" and replace ",00" with ",-"
                    return $formattedValue . ",-";
                }

                $product = Product::where('id', $request->query('id'))->first();
                // dd($product);
                // Enter the share name for your USB printer here
                // $connector = null;
                $connector = new WindowsPrintConnector("80mm Series Printer");

                /* Print a "Hello world" receipt" */
                $printer = new Printer($connector);
                // Workaround here
                /* Initialize */
                $printer->initialize();

                $items = array(
                    new item($product->name, formatRupiah($product->selling_price), true),
                );
                $total = new item('Total', '14.25', true);
                /* Date is kept the same for testing */
                // $date = date('l jS \of F Y h:i:s A');
                $date = Carbon::now();

                /* Start the printer */
                // $logo = EscposImage::load("resources/escpos-php.png", false);
                $printer = new Printer($connector);

                /* Print top logo */
                $printer->setJustification(Printer::JUSTIFY_CENTER);
                // $printer->graphics($logo);

                /* Name of shop */
                $printer->selectPrintMode(Printer::MODE_DOUBLE_WIDTH);
                $printer->text("Cafe Gereja St. Yakobus\n");
                $printer->selectPrintMode();
                $printer->text("Puri Widya Kencana Blok LL01-06\n");
                $printer->text("(031)7412800\n");
                $printer->feed();

                /* Title of receipt */
                $printer->setEmphasis(true);
                $printer->text("Invoice\n");
                $printer->setEmphasis(false);

                /* Items */
                $printer->setJustification(Printer::JUSTIFY_LEFT);
                foreach ($items as $item) {
                    $printer->text($item);
                }
                $printer->setEmphasis(true);
                $printer->setEmphasis(false);
                $printer->feed();

                /* Tax and total */
                $printer->selectPrintMode(Printer::MODE_DOUBLE_WIDTH);
                $printer->text($total);
                $printer->selectPrintMode();

                /* Footer */
                $printer->feed(2);
                $printer->setJustification(Printer::JUSTIFY_CENTER);
                $printer->text("Terima kasih telah berbelanja\n di Cafe St. Yakobus\n");
                $printer->feed(2);
                $printer->text($date . "\n");

                /* Cut the receipt and open the cash drawer */
                $printer->cut();
                $printer->close();
            } catch (Exception $e) {
                // Catch any printing errors
                echo "Error: " . $e->getMessage();
            }
        });
    });
});

require __DIR__ . '/auth.php';
