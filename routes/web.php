<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\FileConvertController;

Route::get('/', function () {
    return Inertia::render('Dashboard');
});

Route::post('/convert', [FileConvertController::class, 'convert'])->name('convert');
Route::get('/download/{filename}', [FileConvertController::class, 'download'])->name('download');
Route::get('/api/history', [FileConvertController::class, 'history'])->name('history');
