<?php
require 'vendor/autoload.php';

use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Settings;

// Simulate Laravel base_path
function base_path($path = '') {
    return dirname(__DIR__) . ($path ? DIRECTORY_SEPARATOR . $path : $path);
}

// Mock storage_path
function storage_path($path = '') {
    return dirname(__DIR__) . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . $path;
}

try {
    $source = 'test.docx';
    // Create a dummy docx
    $phpWord = new \PhpOffice\PhpWord\PhpWord();
    $section = $phpWord->addSection();
    $section->addText('Hello World from RF Convert App');
    $objWriter = IOFactory::createWriter($phpWord, 'Word2007');
    $objWriter->save($source);

    // Test PDF rendering settings
    Settings::setPdfRendererName(Settings::PDF_RENDERER_DOMPDF);
    Settings::setPdfRendererPath(base_path('vendor/dompdf/dompdf'));
    
    echo "Loading document...\n";
    $phpWord = IOFactory::load($source, 'Word2007');
    
    echo "Writing PDF...\n";
    $xmlWriter = IOFactory::createWriter($phpWord, 'PDF');
    $xmlWriter->save('test_result.pdf');
    
    echo "Success: test_result.pdf created.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
