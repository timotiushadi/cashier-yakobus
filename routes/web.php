<?php

use App\Models\Role;
use Inertia\Inertia;

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\GoogleController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\SellingSessionController;
use App\Http\Controllers\SellingTransactionController;
use App\Http\Controllers\ProductSellingTransactionController;
use App\Http\Controllers\InSupplierProductTransactionController;
use App\Http\Controllers\OutSupplierProductTransactionController;
use App\Http\Controllers\ProductSellingTransactionPageController;
use App\Http\Controllers\SupplierMenuImportController;
use App\Models\ProductSellingTransaction;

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
})->middleware(['auth', 'verified'])->name('dashboard');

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
        Route::get('/', [ProductSellingTransactionPageController::class, 'index'])->name('index');
    });

    Route::prefix('/selling')->name('selling.')->group(function () {
        Route::name('product.')->group(function () {
            Route::get('/{session_id}', [ProductSellingTransactionController::class, 'index'])->name('index');
            Route::post('/store', [ProductSellingTransactionController::class, 'store'])->name('store');
        });
    });

    Route::prefix('/in')->name("in.")->group(function () {
        Route::prefix('/product')->name('product.')->group(function () {
            Route::get('/input', [InSupplierProductTransactionController::class, 'input'])->name('input');
            Route::post('/update', [InSupplierProductTransactionController::class, 'update'])->name('update');
        });
    });

    Route::prefix('/out')->name("out.")->group(function () {
        Route::prefix('/product')->name('product.')->group(function () {
            Route::get('/input', [OutSupplierProductTransactionController::class, 'input'])->name('input');
            Route::post('/store', [OutSupplierProductTransactionController::class, 'store'])->name('store');
        });
    });
});

Route::prefix('/backsite')->name('backsite.')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/product')->name('product.')->group(function () {
        Route::get('/', [ProductController::class, 'index'])->name('index');
        Route::get('/create', [ProductController::class, 'create'])->name('create');
        Route::post('/store', [ProductController::class, 'store'])->name('store');
        Route::get('/edit/{id}', [ProductController::class, 'edit'])->name('edit');
        Route::patch('/update/{id}', [ProductController::class, 'update'])->name('update');
        Route::delete('/delete/{id}', [ProductController::class, 'delete'])->name('delete');
        Route::prefix('/print')->name('print.')->group(function () {
            Route::prefix('/barcode')->name('barcode.')->group(function () {
                Route::get('/fixed/{id}', [ProductController::class, 'printBarcodeFixedQuantity'])->name('fixed');
                Route::get('/multi/{id}', [ProductController::class, 'printMultiBarcode'])->name('multi');
                Route::get('/selling', [ProductController::class, 'printSellingProductBarcode'])->name('selling');
            });
        });
        Route::patch(
            '/update-is-selling/{id}',
            [ProductController::class, 'updateIsSelling']
        )->name('updateIsSelling');
        Route::patch('/sell-all', [ProductController::class, 'sell_all'])->name('sell-all');
        Route::post('/reset', [ProductController::class, 'resetProductQuantities'])->name('reset');
        Route::patch('/activate-new-period', [ProductController::class, 'activateNewPeriod'])->name('activate-new-period');
    });

    Route::prefix('/session')->name('session.')->group(function () {
        Route::get('/', [SellingSessionController::class, 'index'])->name('index');
        Route::get('/create', [SellingSessionController::class, 'create'])->name('create');
        Route::post('/store', [SellingSessionController::class, 'store'])->name('store');
        Route::get('/edit/{id}', [SellingSessionController::class, 'edit'])->name('edit');
        Route::patch('/update/{id}', [SellingSessionController::class, 'update'])->name('update');
        Route::delete('/delete/{id}', [SellingSessionController::class, 'delete'])->name('delete');
    });

    Route::prefix('/transaction')->name('transaction.')->group(function () {
        Route::prefix('/selling')->name('selling.')->group(function () {
            Route::prefix('/product')->name('product.')->group(function () {
                Route::get('/', [SellingTransactionController::class, 'index'])->name('index');
                Route::get('/print/{id}', [SellingTransactionController::class, 'print'])->name('print');
            });
            Route::get('/export', [SellingTransactionController::class, 'export'])->name('export');
            Route::delete('/delete/{id}', [SellingTransactionController::class, 'destroy'])->name('delete');
            Route::post('/revert/{id}', [SellingTransactionController::class, 'revert'])->name('revert');
        });

        Route::prefix('/in')->name('in.')->group(function () {
            Route::get('/', [InSupplierProductTransactionController::class, 'index'])->name('index');
            Route::get('/print', [InSupplierProductTransactionController::class, 'print'])->name('print');
            Route::delete('/delete/{id}', [InSupplierProductTransactionController::class, 'delete'])->name('delete');
            Route::post('/revert/{id}', [InSupplierProductTransactionController::class, 'revert'])->name('revert');
        });
    });

    Route::prefix('/supplier')->name('supplier.')->group(function () {
        Route::get('/', [SupplierController::class, 'index'])->name('index');
        Route::get('/create', [SupplierController::class, 'create'])->name('create');
        Route::post('/store', [SupplierController::class, 'store'])->name('store');
        Route::get('/edit/{id}', [SupplierController::class, 'edit'])->name('edit');
        Route::get('/export/{id}', [SupplierController::class, 'exportSupplierProductBarcodes'])->name('export');
        Route::patch('/update/{supplier}', [SupplierController::class, 'update'])->name('update');
        Route::patch('/update-product/{id}', [SupplierController::class, 'updateSupplierProduct'])->name('update.product');
        Route::delete('/delete/{id}', [SupplierController::class, 'delete'])->name('delete');
        Route::prefix('/print')->name('print.')->group(function () {
            Route::prefix('/product')->name('product.')->group(function () {
                Route::get('/related/{id}', [SupplierController::class, 'printAllSupplierProductBarcode'])->name('related');
                Route::get('/all', [SupplierController::class, 'printAllProductBarcode'])->name('all');
            });
        });
        Route::prefix('/import')->name('import.')->group(function () {
            Route::get('/', [SupplierMenuImportController::class, 'index'])->name('index');
            Route::get('/template', [SupplierMenuImportController::class, 'downloadTemplate'])->name('template');
            Route::post('/preview', [SupplierMenuImportController::class, 'preview'])->name('preview');
            Route::post('/commit', [SupplierMenuImportController::class, 'commit'])->name('commit');
        });
    });

    Route::prefix('/management-access')->name('management-access.')->group(function () {
        Route::resource('/permission', PermissionController::class);

        Route::patch('/role/detach/{role}', [RoleController::class, 'detach_permission'])->name('role.detach');
        Route::resource('/role', RoleController::class);
        Route::resource('/user', UserController::class);
    });
});

require __DIR__ . '/auth.php';
