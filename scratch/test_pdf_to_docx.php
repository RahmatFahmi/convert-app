<?php
require __DIR__ . '/../vendor/autoload.php';

use Smalot\PdfParser\Parser;
use PhpOffice\PhpWord\IOFactory;

try {
    $pdfFile = 'test_result.pdf'; // Use the PDF created in previous test
    if (!file_exists($pdfFile)) {
        die("PDF file not found. Run test_conv_fixed.php first.\n");
    }

    echo "Parsing PDF...\n";
    $parser = new Parser();
    $pdf = $parser->parseFile($pdfFile);
    $text = $pdf->getText();
    
    echo "Extracted Text:\n" . substr($text, 0, 100) . "...\n";

    echo "Creating DOCX...\n";
    $phpWord = new \PhpOffice\PhpWord\PhpWord();
    $section = $phpWord->addSection();
    $lines = explode("\n", $text);
    foreach ($lines as $line) {
        $line = trim($line);
        if (!empty($line)) {
            $section->addText($line);
        }
    }

    $objWriter = IOFactory::createWriter($phpWord, 'Word2007');
    $objWriter->save('pdf_to_docx_result.docx');
    
    echo "Success: pdf_to_docx_result.docx created.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
