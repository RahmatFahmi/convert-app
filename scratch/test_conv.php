<?php
require 'vendor/autoload.php';

use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Settings;

try {
    $source = 'test.docx';
    // Create a dummy docx if not exists
    $phpWord = new \PhpOffice\PhpWord\PhpWord();
    $section = $phpWord->addSection();
    $section->addText('Hello World');
    $objWriter = IOFactory::createWriter($phpWord, 'Word2007');
    $objWriter->save($source);

    Settings::setPdfRendererName(Settings::PDF_RENDERER_DOMPDF);
    Settings::setPdfRendererPath(__DIR__ . '/vendor/dompdf/dompdf');
    
    $phpWord = IOFactory::load($source);
    $xmlWriter = IOFactory::createWriter($phpWord, 'PDF');
    $xmlWriter->save('test.pdf');
    echo "Success\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
