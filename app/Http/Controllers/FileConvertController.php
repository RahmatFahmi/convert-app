<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\FileConverterService;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class FileConvertController extends Controller
{
    protected $converter;

    public function __construct(FileConverterService $converter)
    {
        $this->converter = $converter;
    }

    public function convert(Request $request)
    {
        $request->validate([
            'files.*' => 'required|file|max:51200', // 50MB max
            'targetFormat' => 'required|string',
        ]);

        $files = $request->file('files');
        $targetFormat = strtolower($request->targetFormat);
        $results = [];

        try {
            // Individual conversion for all formats
            foreach ($files as $file) {
                $convertedName = $this->converter->convert($file, $targetFormat);
                $size = Storage::disk('public')->size('conversions/' . $convertedName);
                
                $results[] = [
                    'original_name' => $file->getClientOriginalName(),
                    'converted_name' => $convertedName,
                    'download_url' => route('download', ['filename' => $convertedName]),
                    'size' => $size,
                ];

                $this->saveToHistory($convertedName, $file->getClientOriginalName(), $size, strtoupper($targetFormat));
            }

            return response()->json([
                'success' => true,
                'files' => $results
            ]);
        } catch (\Exception $e) {
            Log::error('Conversion error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal: ' . $e->getMessage()
            ], 500);
        }
    }

    private function saveToHistory($name, $original, $sizeInBytes, $type)
    {
        $history = session()->get('conversion_history', []);
        array_unshift($history, [
            'id' => uniqid(),
            'name' => $name,
            'original' => $original,
            'date' => now()->diffForHumans(),
            'size' => number_format($sizeInBytes / 1024, 1) . ' KB',
            'type' => $type
        ]);
        session()->put('conversion_history', array_slice($history, 0, 10));
    }

    public function download($filename)
    {
        $path = storage_path('app/public/conversions/' . $filename);
        if (!file_exists($path)) {
            abort(404);
        }
        return response()->download($path);
    }

    public function history()
    {
        return response()->json(session()->get('conversion_history', []));
    }
}
