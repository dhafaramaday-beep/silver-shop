<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\FaqController as AdminFaqController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\Admin\PromotionController as AdminPromotionController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ShopController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::get('/home', [ShopController::class, 'home']);
Route::get('/products', [ShopController::class, 'products']);
Route::get('/products/{slug}', [ShopController::class, 'product']);
Route::get('/categories', [ShopController::class, 'categories']);
Route::get('/promotions', [ShopController::class, 'promotions']);
Route::get('/faqs', [ShopController::class, 'faqs']);
Route::get('/shop-meta', [ShopController::class, 'meta']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/checkout/quote', [CheckoutController::class, 'quote']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);
    Route::post('/orders/{orderNumber}/cancel', [OrderController::class, 'cancel']);
});

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/products', [AdminProductController::class, 'index']);
    Route::post('/products', [AdminProductController::class, 'store']);
    Route::match(['put', 'post'], '/products/{product}', [AdminProductController::class, 'update']);
    Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);

    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::get('/orders/{orderNumber}', [AdminOrderController::class, 'show']);
    Route::patch('/orders/{orderNumber}/status', [AdminOrderController::class, 'updateStatus']);

    Route::get('/promotions', [AdminPromotionController::class, 'index']);
    Route::post('/promotions', [AdminPromotionController::class, 'store']);
    Route::match(['put', 'post'], '/promotions/{promotion}', [AdminPromotionController::class, 'update']);
    Route::delete('/promotions/{promotion}', [AdminPromotionController::class, 'destroy']);

    Route::get('/faqs', [AdminFaqController::class, 'index']);
    Route::post('/faqs', [AdminFaqController::class, 'store']);
    Route::match(['put', 'post'], '/faqs/{faq}', [AdminFaqController::class, 'update']);
    Route::delete('/faqs/{faq}', [AdminFaqController::class, 'destroy']);
});
