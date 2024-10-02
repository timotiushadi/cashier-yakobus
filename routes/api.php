<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SellingSessionController;
use App\Http\Controllers\SellingTransactionController;
use App\Http\Controllers\SupplierController;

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
});

Route::prefix('/session')->name('api.session.')->group(function () {
    Route::get('/list', [SellingSessionController::class, 'apiGetSession'])->name('list');
});

Route::prefix('/selling')->name('api.selling.')->group(function () {
    Route::get('/list', [SellingTransactionController::class, 'apiGetList'])->name('list');
});

Route::prefix('/supplier')->name('api.supplier.')->group(function () {
    Route::get('/list', [SupplierController::class, 'apiGetList'])->name('list');
});
