<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SupplierController;
use App\Models\InSupplierProductTransaction;
use App\Http\Controllers\StatisticController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\SellingSessionController;
use App\Http\Controllers\SellingTransactionController;
use App\Http\Controllers\ProductSellingTransactionController;
use App\Http\Controllers\InSupplierProductTransactionController;
use App\Http\Controllers\OutSupplierProductTransactionController;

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

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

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
