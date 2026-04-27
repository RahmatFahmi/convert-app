<?php
/**
 * Test script: check if LibreOffice is available and do a test conversion.
 * Run from project root: php scratch/check_libreoffice.php
 */

$paths = [
    'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
    'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
    'C:\\Program Files\\LibreOffice 7\\program\\soffice.exe',
    'C:\\Program Files\\LibreOffice 24\\program\\soffice.exe',
    'C:\\Program Files\\LibreOffice 25\\program\\soffice.exe',
];

$found = null;
foreach ($paths as $path) {
    if (file_exists($path)) {
        $found = $path;
        break;
    }
}

if (!$found) {
    // Try PATH
    $output = [];
    exec('where soffice 2>nul', $output);
    if (!empty($output) && file_exists(trim($output[0]))) {
        $found = trim($output[0]);
    }
}

if (!$found) {
    echo "❌ LibreOffice TIDAK ditemukan.\n";
    echo "   Silakan install dari: https://www.libreoffice.org/download/\n";
    echo "   Setelah install, jalankan script ini lagi untuk verifikasi.\n";
    exit(1);
}

echo "✅ LibreOffice ditemukan: $found\n";
echo "   Mencoba test konversi...\n";

// Create a simple test DOCX using PhpWord
require __DIR__ . '/../vendor/autoload.php';

$phpWord = new \PhpOffice\PhpWord\PhpWord();
$section = $phpWord->addSection();
$section->addText('Test konversi LibreOffice - RF Convert App');
$section->addText('Jika file ini muncul dengan format yang benar, LibreOffice berhasil!');
$writer = \PhpOffice\PhpWord\IOFactory::createWriter($phpWord, 'Word2007');

$convDir = __DIR__ . '/../storage/app/public/conversions';
if (!is_dir($convDir)) mkdir($convDir, 0777, true);

$testDocx = $convDir . '/test_lo_input.docx';
$writer->save($testDocx);
echo "   Test DOCX dibuat: $testDocx\n";

// Convert with LibreOffice
$soffice = escapeshellarg($found);
$outDir  = escapeshellarg($convDir);
$input   = escapeshellarg($testDocx);
$cmd = "$soffice --headless --convert-to pdf --outdir $outDir $input 2>&1";

echo "   Menjalankan: $cmd\n";
$output = [];
exec($cmd, $output, $code);
echo "   Output: " . implode("\n   ", $output) . "\n";
echo "   Exit code: $code\n";

$expectedPdf = $convDir . '/test_lo_input.pdf';
if (file_exists($expectedPdf)) {
    $size = filesize($expectedPdf);
    echo "✅ SUKSES! PDF dibuat: $expectedPdf ($size bytes)\n";
    echo "   LibreOffice siap digunakan untuk konversi dokumen berkualitas tinggi.\n";
} else {
    echo "❌ PDF tidak ditemukan setelah konversi. Cek output di atas.\n";
}
