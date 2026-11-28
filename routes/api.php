<?php

use App\Http\Controllers\InSupplierProductTransactionController;
use App\Http\Controllers\OutSupplierProductTransactionController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductSellingTransactionController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SellingSessionController;
use App\Http\Controllers\SellingTransactionController;
use App\Http\Controllers\StatisticController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\SupplierLockController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::prefix('/product')->name('api.product.')->group(function () {
    Route::get('/list', [ProductController::class, 'apiGetList'])->name('list');
    Route::get('/item/{barcode}', [ProductController::class, 'apiGetItem'])->name('item');
    Route::get('/fetch', [ProductController::class, 'apiFetchProduct'])->name('fetch');
    // Route::prefix('/')->group(function () {
    //     Route::get('/', [ProductController::class, 'apiGetItem'])->name('item');
    // });
});

Route::prefix('/session')->name('api.session.')->group(function () {
    Route::get('/list', [SellingSessionController::class, 'apiGetSession'])->name('list');
});

Route::prefix('/selling')->name('api.selling.')->group(function () {
    Route::get('/list', [SellingTransactionController::class, 'apiGetList'])->name('list');
});

Route::prefix('/stats')->name('api.stats.')->group(function () {
    Route::get('/total', [StatisticController::class, 'apiStatisticGetTotalSelling'])->name('total');
    Route::get('/qr-total', [StatisticController::class, 'apiStatisticGetTotalPaymentMethodLastSell'])->name('qr-total');
    Route::get('/transaction-total', [StatisticController::class, 'apiGetTotalTransaction'])->name('all');
    Route::get('/sales-total', [StatisticController::class, 'apiGetTotalSales'])->name('sales-total');
    Route::get('/sales-yoy', [StatisticController::class, 'apiGetSalesYearOverYear'])->name('sales-yoy');
    Route::get('/avg-transaction-value', [StatisticController::class, 'apiGetAverageTransactionValue'])->name('avg-transaction-value');
    Route::get('/payment-method-breakdown', [StatisticController::class, 'apiGetPaymentMethodBreakdown'])->name('payment-method-breakdown');
    Route::get('/top-products', [StatisticController::class, 'apiGetTopSellingProducts'])->name('top-products');
    Route::get('/top-suppliers', [StatisticController::class, 'apiGetTopSuppliersBySales'])->name('top-suppliers');
    Route::get('/product-total', [StatisticController::class, 'apiGetTotalProduct'])->name('product-total');
    Route::get('/supplier-total', [StatisticController::class, 'apiGetTotalSupplier'])->name('supplier-total');
    Route::get('/lastest-sales', [StatisticController::class, 'apiGetLastestSales'])->name('latest-sales');
    Route::get('/today-sales-breakdown', [StatisticController::class, 'apiGetTodaySalesByUserAndSession'])->name('today-sales-breakdown');
    Route::get('/consignment-financial', [StatisticController::class, 'apiGetConsignmentFinancialSummary'])->name('consignment-financial');
    Route::get('/consignment-operational', [StatisticController::class, 'apiGetConsignmentOperationalStats'])->name('consignment-operational');
    Route::get('/consignment-vendor-cycle', [StatisticController::class, 'apiGetVendorCycleStatus'])->name('consignment-vendor-cycle');
    Route::get('/consignment-leaderboard', [StatisticController::class, 'apiGetConsignmentVendorLeaderboard'])->name('consignment-leaderboard');
    Route::get('/comparisons', [StatisticController::class, 'apiGetComparisonMetrics'])->name('comparisons');
});

Route::prefix('/supplier')->name('api.supplier.')->group(function () {
    Route::get('/list', [SupplierController::class, 'apiGetList'])->name('list');
    Route::get('/available-number', [SupplierController::class, 'apiAvailableNumbers'])->name('available-number');
});

Route::prefix('/permission')->name('api.permission.')->group(function () {
    Route::get('/list', [PermissionController::class, 'apiGetList'])->name('list');
});

Route::prefix('/user')->name('api.user.')->group(function () {
    Route::get('/list', [UserController::class, 'apiGetList'])->name('list');
});

Route::prefix('/role')->name('api.role.')->group(function () {
    Route::get('/list', [RoleController::class, 'apiGetList'])->name('list');
});

Route::prefix('/in')->name('api.in.')->group(function () {
    Route::get('/supplier-product', [InSupplierProductTransactionController::class, 'apiGetList'])->name('list');
    Route::get('/history', [InSupplierProductTransactionController::class, 'apiGetTodayHistory'])->name('history');
});

Route::prefix('/out')->name('api.out.')->group(function () {
    Route::get('/supplier', [OutSupplierProductTransactionController::class, 'apiGetList'])->name('list');
    Route::get('/today', [OutSupplierProductTransactionController::class, 'apiGetTodayRecap'])->name('today');
});

Route::prefix('/front')->name('api.front.')->group(function () {
    Route::get('/history-by-userID', [ProductSellingTransactionController::class, 'apiGetHistoryByUserID'])->name('history.user');
});

Route::middleware('auth')->prefix('/out/lock')->name('api.out.lock.')->group(function () {
    // Read-only: no permission required beyond being logged in.
    Route::get('/today', [SupplierLockController::class, 'today'])->name('today');
    Route::get('/status/{supplier_id}', [SupplierLockController::class, 'status'])->name('status');

    // Acquire a counting lock. Any authenticated user may do this.
    Route::post('/{supplier_id}', [SupplierLockController::class, 'lock'])->name('lock');

    // Promote counting -> submitted. Called after a return row is saved.
    Route::post('/submit/{supplier_id}', [SupplierLockController::class, 'submit'])->name('submit');

    // Force-unlock a stuck counting lock. Admin-only.
    Route::delete('/{supplier_id}', [SupplierLockController::class, 'unlock'])
        ->name('unlock')
        ->middleware('can:out_supply_access'); // reuse existing admin permission
});
