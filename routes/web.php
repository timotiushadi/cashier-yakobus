<?php

use App\Http\Controllers\GoogleController;
use App\Http\Controllers\InSupplierProductTransactionController;
use App\Http\Controllers\OutSupplierProductTransactionController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\ProductBulkController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductSellingTransactionController;
use App\Http\Controllers\ProductSellingTransactionPageController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SellingSessionController;
use App\Http\Controllers\SellingTransactionController;
use App\Http\Controllers\SupplierBulkController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\SupplierMenuImportController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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
    return Inertia::render('Auth/Login');
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified', 'can:dashboard_access'])->name('dashboard');

Route::prefix('/prototype')->name('prototype.')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Prototype/Dashboard');
    })->middleware('can:dashboard_access')->name('dashboard');

    Route::get('/setor-awal', function () {
        return Inertia::render('Prototype/InSupplierProduct/Index');
    })->middleware('can:supply_access')->name('in.product.input');

    Route::get('/kasir/{session_id?}', function ($session_id = null) {
        $sessions = \App\Models\SellingSession::all();
        $selectedSession = $session_id ? \App\Models\SellingSession::find($session_id) : $sessions->first();
        return Inertia::render('Prototype/ProductSelling/Index', [
            'sessions' => $sessions,
            'session' => $sessions,
            'session_id' => $selectedSession,
        ]);
    })->middleware('can:sell_access')->name('selling.index');

    Route::get('/barang-kembali', function () {
        return Inertia::render('Prototype/OutSupplierProduct/Index');
    })->middleware('can:out_supply_access')->name('out.product.input');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::prefix('/google')->name('google.')->group(function () {
    Route::get('/auth', [GoogleController::class, 'login'])->name('login');
    Route::any('/callback', [GoogleController::class, 'callback'])->name('callback');
});

Route::name('frontsite.')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/start')->name('start.')->group(function () {
        Route::get('/', [ProductSellingTransactionPageController::class, 'index'])->name('index')->middleware('can:sell_access');
    });

    Route::prefix('/selling')->name('selling.')->group(function () {
        Route::name('product.')->group(function () {
            Route::get('/{session_id}', [ProductSellingTransactionController::class, 'index'])->name('index')->middleware('can:sell_access');
            Route::post('/store', [ProductSellingTransactionController::class, 'store'])->name('store')->middleware('can:sell_create');
        });
    });

    Route::prefix('/in')->name('in.')->group(function () {
        Route::prefix('/product')->name('product.')->group(function () {
            Route::get('/input', [InSupplierProductTransactionController::class, 'input'])->name('input')->middleware('can:supply_access');
            Route::post('/update', [InSupplierProductTransactionController::class, 'update'])->name('update')->middleware('can:supply_create');
        });
    });

    Route::prefix('/out')->name('out.')->group(function () {
        Route::prefix('/product')->name('product.')->group(function () {
            Route::get('/input', [OutSupplierProductTransactionController::class, 'input'])->name('input')->middleware('can:out_supply_access');
            Route::post('/store', [OutSupplierProductTransactionController::class, 'store'])->name('store')->middleware('can:out_supply_create');
        });
    });
});

Route::prefix('/backsite')->name('backsite.')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/product')->name('product.')->group(function () {
        Route::get('/', [ProductController::class, 'index'])->name('index')->middleware('can:product_access');
        Route::get('/create', [ProductController::class, 'create'])->name('create')->middleware('can:product_access');
        Route::post('/store', [ProductController::class, 'store'])->name('store')->middleware('can:product_create');
        Route::prefix('/bulk')->name('bulk.')->middleware('can:product_create')->group(function () {
            Route::get('/', [ProductBulkController::class, 'index'])->name('index');
            Route::get('/source-products', [ProductBulkController::class, 'sourceProducts'])->name('source-products');
            Route::post('/store', [ProductBulkController::class, 'store'])->name('store');
        });
        Route::get('/edit/{id}', [ProductController::class, 'edit'])->name('edit')->middleware('can:product_access');
        Route::patch('/update/{id}', [ProductController::class, 'update'])->name('update')->middleware('can:product_update');
        Route::delete('/delete/{id}', [ProductController::class, 'delete'])->name('delete')->middleware('can:product_delete');
        Route::prefix('/print')->name('print.')->group(function () {
            Route::prefix('/barcode')->name('barcode.')->group(function () {
                Route::get('/fixed/{id}', [ProductController::class, 'printBarcodeFixedQuantity'])->name('fixed')->middleware('can:product_print_barcode');
                Route::get('/multi/{id}', [ProductController::class, 'printMultiBarcode'])->name('multi')->middleware('can:product_print_barcode');
                Route::get('/selling', [ProductController::class, 'printSellingProductBarcode'])->name('selling')->middleware('can:product_print_barcode');
            });
        });
        Route::patch(
            '/update-is-selling/{id}',
            [ProductController::class, 'updateIsSelling']
        )->name('updateIsSelling')->middleware('can:product_update');
        Route::patch('/sell-all', [ProductController::class, 'sell_all'])->name('sell-all')->middleware('can:product_sell_all');
        Route::post('/reset', [ProductController::class, 'resetProductQuantities'])->name('reset')->middleware('can:product_reset');
        Route::get('/reset-status', [ProductController::class, 'getResetStatus'])->name('reset-status')->middleware('can:product_reset');
        Route::patch('/activate-new-period', [ProductController::class, 'activateNewPeriod'])->name('activate-new-period')->middleware('can:product_activate_period');
    });

    Route::prefix('/session')->name('session.')->group(function () {
        Route::get('/', [SellingSessionController::class, 'index'])->name('index')->middleware('can:session_access');
        Route::get('/create', [SellingSessionController::class, 'create'])->name('create')->middleware('can:session_access');
        Route::post('/store', [SellingSessionController::class, 'store'])->name('store')->middleware('can:session_create');
        Route::get('/edit/{id}', [SellingSessionController::class, 'edit'])->name('edit')->middleware('can:session_access');
        Route::patch('/update/{id}', [SellingSessionController::class, 'update'])->name('update')->middleware('can:session_edit');
        Route::delete('/delete/{id}', [SellingSessionController::class, 'delete'])->name('delete')->middleware('can:session_delete');
    });

    Route::prefix('/transaction')->name('transaction.')->group(function () {
        Route::prefix('/selling')->name('selling.')->group(function () {
            Route::prefix('/product')->name('product.')->group(function () {
                Route::get('/', [SellingTransactionController::class, 'index'])->name('index')->middleware('can:sell_access');
                Route::get('/print/{id}', [SellingTransactionController::class, 'print'])->name('print')->middleware('can:sell_access');
            });
            Route::get('/export', [SellingTransactionController::class, 'export'])->name('export')->middleware('can:sell_print_invoice');
            Route::delete('/delete/{id}', [SellingTransactionController::class, 'destroy'])->name('delete')->middleware('can:sell_delete');
            Route::post('/revert/{id}', [SellingTransactionController::class, 'revert'])->name('revert')->middleware('can:sell_delete');
        });

        Route::prefix('/in')->name('in.')->group(function () {
            Route::get('/', [InSupplierProductTransactionController::class, 'index'])->name('index')->middleware('can:supply_access');
            Route::get('/print', [InSupplierProductTransactionController::class, 'print'])->name('print')->middleware('can:supply_access');
            // Per-vendor deposit note carried to the count (issue #88).
            Route::get('/note/{supplier_id}', [InSupplierProductTransactionController::class, 'printDepositNote'])->name('note')->middleware('can:supply_access');
            // delete route removed (issue #66) - forceDelete() bypassed
            // stock adjustment entirely; revert() is the only supported way
            // to undo a stock-in.
            Route::post('/revert/{id}', [InSupplierProductTransactionController::class, 'revert'])->name('revert')->middleware('can:supply_delete');
        });
    });

    Route::prefix('/supplier')->name('supplier.')->group(function () {
        Route::get('/', [SupplierController::class, 'index'])->name('index')->middleware('can:supplier_access');
        Route::get('/create', [SupplierController::class, 'create'])->name('create')->middleware('can:supplier_access');
        Route::post('/store', [SupplierController::class, 'store'])->name('store')->middleware('can:supplier_create');
        Route::get('/edit/{id}', [SupplierController::class, 'edit'])->name('edit')->middleware('can:supplier_access');
        Route::get('/export/{id}', [SupplierController::class, 'exportSupplierProductBarcodes'])->name('export')->middleware('can:supplier_print_excel');
        Route::patch('/update/{supplier}', [SupplierController::class, 'update'])->name('update')->middleware('can:supplier_edit');
        Route::patch('/update-product/{supplier}', [SupplierController::class, 'updateSupplierProduct'])->name('update.product')->middleware(['can:supplier_edit', 'can:product_update']);
        Route::delete('/delete/{id}', [SupplierController::class, 'delete'])->name('delete')->middleware('can:supplier_delete');
        Route::prefix('/print')->name('print.')->group(function () {
            Route::prefix('/product')->name('product.')->group(function () {
                Route::get('/related/{id}', [SupplierController::class, 'printAllSupplierProductBarcode'])->name('related')->middleware('can:product_print_barcode');
                Route::get('/all', [SupplierController::class, 'printAllProductBarcode'])->name('all')->middleware('can:product_print_barcode');
            });
        });
        Route::prefix('/import')->name('import.')->group(function () {
            Route::get('/', [SupplierMenuImportController::class, 'index'])->name('index')->middleware('can:supplier_create');
            Route::get('/template', [SupplierMenuImportController::class, 'downloadTemplate'])->name('template')->middleware('can:supplier_create');
            Route::post('/preview', [SupplierMenuImportController::class, 'preview'])->name('preview')->middleware('can:supplier_create');
            Route::post('/commit', [SupplierMenuImportController::class, 'commit'])->name('commit')->middleware('can:supplier_create');
        });
        Route::prefix('/bulk')->name('bulk.')->middleware('can:supplier_create')->group(function () {
            Route::get('/', [SupplierBulkController::class, 'index'])->name('index');
            Route::get('/source-suppliers', [SupplierBulkController::class, 'sourceSuppliers'])->name('source-suppliers');
            Route::get('/template', [SupplierBulkController::class, 'downloadTemplate'])->name('template');
            Route::post('/preview', [SupplierBulkController::class, 'preview'])->name('preview');
            Route::post('/store', [SupplierBulkController::class, 'store'])->name('store');
        });
    });

    Route::prefix('/management-access')->name('management-access.')->group(function () {
        Route::prefix('/permission')->name('permission.')->middleware('can:permission_access')->group(function () {
            Route::get('/', [PermissionController::class, 'index'])->name('index');
            Route::get('/create', [PermissionController::class, 'create'])->name('create');
            Route::post('/', [PermissionController::class, 'store'])->name('store');
            Route::get('/{permission}', [PermissionController::class, 'show'])->name('show');
            Route::get('/{permission}/edit', [PermissionController::class, 'edit'])->name('edit');
            Route::match(['put', 'patch'], '/{permission}', [PermissionController::class, 'update'])->name('update');
            Route::delete('/{permission}', [PermissionController::class, 'destroy'])->name('destroy');
        });

        Route::prefix('/role')->name('role.')->group(function () {
            Route::get('/', [RoleController::class, 'index'])->name('index')->middleware('can:role_access');
            Route::get('/create', [RoleController::class, 'create'])->name('create')->middleware('can:role_access');
            Route::post('/', [RoleController::class, 'store'])->name('store')->middleware('can:role_create');
            Route::get('/{role}', [RoleController::class, 'show'])->name('show')->middleware('can:role_show');
            Route::get('/{role}/edit', [RoleController::class, 'edit'])->name('edit')->middleware('can:role_access');
            Route::match(['put', 'patch'], '/{role}', [RoleController::class, 'update'])->name('update')->middleware('can:role_edit');
            Route::delete('/{role}', [RoleController::class, 'destroy'])->name('destroy')->middleware('can:role_delete');
            Route::patch('/detach/{role}', [RoleController::class, 'detach_permission'])->name('detach')->middleware('can:role_edit');
        });

        Route::prefix('/user')->name('user.')->group(function () {
            Route::get('/', [UserController::class, 'index'])->name('index')->middleware('can:user_access');
            Route::get('/create', [UserController::class, 'create'])->name('create')->middleware('can:user_access');
            Route::post('/', [UserController::class, 'store'])->name('store')->middleware('can:user_create');
            Route::get('/{user}', [UserController::class, 'show'])->name('show')->middleware('can:user_show');
            Route::get('/{user}/edit', [UserController::class, 'edit'])->name('edit')->middleware('can:user_access');
            Route::match(['put', 'patch'], '/{user}', [UserController::class, 'update'])->name('update')->middleware('can:user_edit');
            Route::delete('/{user}', [UserController::class, 'destroy'])->name('destroy')->middleware('can:user_delete');
        });
    });
});

require __DIR__.'/auth.php';
