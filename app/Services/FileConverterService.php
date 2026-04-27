<?php

namespace App\Services;

use Exception;
use Dompdf\Dompdf;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Settings;

class FileConverterService
{
    /**
     * Path ke LibreOffice executable.
     * Akan dicari otomatis di berbagai lokasi instalasi umum.
     */
    private function getLibreOfficePath(): ?string
    {
        $paths = [
            'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
            'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
            'C:\\Program Files\\LibreOffice 7\\program\\soffice.exe',
            'C:\\Program Files\\LibreOffice 24\\program\\soffice.exe',
            'C:\\Program Files\\LibreOffice 25\\program\\soffice.exe',
        ];

        foreach ($paths as $path) {
            if (file_exists($path)) {
                return $path;
            }
        }

        // Try from PATH
        $output = [];
        exec('where soffice 2>nul', $output);
        if (!empty($output) && file_exists($output[0])) {
            return $output[0];
        }

        return null;
    }

    private function hasLibreOffice(): bool
    {
        return $this->getLibreOfficePath() !== null;
    }

    /**
     * Convert a file using LibreOffice headless (best quality, preserves layout perfectly).
     */
    private function convertWithLibreOffice(string $source, string $targetFormat, string $outputDir): string
    {
        $soffice = $this->getLibreOfficePath();
        $loFormat = $this->getLibreOfficeFormat($targetFormat);

        $source = escapeshellarg($source);
        $outputDir = escapeshellarg($outputDir);

        $cmd = "\"$soffice\" --headless --convert-to {$loFormat} --outdir {$outputDir} {$source} 2>&1";
        
        $output = [];
        $returnCode = 0;
        exec($cmd, $output, $returnCode);

        if ($returnCode !== 0) {
            throw new Exception("LibreOffice gagal: " . implode("\n", $output));
        }

        return implode("\n", $output);
    }

    private function getLibreOfficeFormat(string $format): string
    {
        $map = [
            'pdf'  => 'pdf',
            'docx' => 'docx:"Microsoft Word 2007-2019 XML"',
            'odt'  => 'odt',
            'rtf'  => 'rtf',
            'html' => 'html',
            'txt'  => 'txt',
        ];
        return $map[$format] ?? $format;
    }

    public function convert($file, $targetFormat)
    {
        $extension    = strtolower($file->getClientOriginalExtension());
        $fileName     = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $tempPath     = $file->getRealPath();
        $convDir      = storage_path('app/public/conversions');
        $outputFileName = $fileName . '.' . $targetFormat;
        $outputPath   = $convDir . DIRECTORY_SEPARATOR . $outputFileName;

        if (!file_exists($convDir)) {
            mkdir($convDir, 0777, true);
        }

        // ── Image conversions: always use GD (fast, reliable) ──────────────
        $imageExts = ['jpg', 'jpeg', 'png', 'webp'];
        if (in_array($targetFormat, ['jpg', 'png', 'webp']) && in_array($extension, $imageExts)) {
            return $this->convertImage($tempPath, $targetFormat, $outputPath);
        }

        // ── Image → PDF: use Dompdf (no LibreOffice needed) ────────────────
        if ($targetFormat === 'pdf' && in_array($extension, $imageExts)) {
            return $this->convertImageToPdf($tempPath, $extension, $outputPath);
        }

        // ── Image → DOCX: embed image in Word doc ──────────────────────────
        if (in_array($targetFormat, ['docx', 'odt', 'rtf', 'html', 'txt']) && in_array($extension, $imageExts)) {
            return $this->convertImageToDocument($tempPath, $targetFormat, $outputPath);
        }

        // ── Document conversions: use LibreOffice if available ─────────────
        $docExts = ['docx', 'odt', 'rtf', 'html', 'txt', 'pdf', 'doc', 'xls', 'xlsx', 'ppt', 'pptx'];
        if (in_array($extension, $docExts) && in_array($targetFormat, ['pdf', 'docx', 'odt', 'rtf', 'html', 'txt'])) {
            if ($this->hasLibreOffice()) {
                return $this->convertDocumentWithLibreOffice($tempPath, $extension, $targetFormat, $convDir, $outputFileName);
            } else {
                // Fallback: PHP-only (limited quality)
                return $this->convertDocumentFallback($tempPath, $extension, $targetFormat, $outputPath);
            }
        }

        throw new Exception("Konversi dari {$extension} ke {$targetFormat} tidak didukung.");
    }

    // ──────────────────────────────────────────────────────────────────────────
    // LibreOffice-based document conversion (BEST QUALITY)
    // ──────────────────────────────────────────────────────────────────────────

    private function convertDocumentWithLibreOffice(
        string $source,
        string $extension,
        string $targetFormat,
        string $convDir,
        string $expectedFileName
    ): string {
        // LibreOffice always outputs with the original filename + new extension.
        // We copy the source to a temp file so the output filename is predictable.
        $tempName = 'lo_input_' . time() . '_' . rand(1000, 9999) . '.' . $extension;
        $tempInput = $convDir . DIRECTORY_SEPARATOR . $tempName;
        copy($source, $tempInput);

        try {
            $this->convertWithLibreOffice($tempInput, $targetFormat, $convDir);
        } finally {
            if (file_exists($tempInput)) {
                unlink($tempInput);
            }
        }

        // LibreOffice output: same name as input file but with new extension
        $loOutputName = pathinfo($tempName, PATHINFO_FILENAME) . '.' . $this->getLoOutputExtension($targetFormat);
        $loOutputPath = $convDir . DIRECTORY_SEPARATOR . $loOutputName;

        if (!file_exists($loOutputPath)) {
            // Try PDF special case where format string may differ
            $loOutputPath = $convDir . DIRECTORY_SEPARATOR . pathinfo($tempName, PATHINFO_FILENAME) . '.pdf';
        }

        if (!file_exists($loOutputPath)) {
            throw new Exception("LibreOffice selesai tapi file output tidak ditemukan. Pastikan LibreOffice terinstal dengan benar.");
        }

        // Rename to expected output filename
        $finalPath = $convDir . DIRECTORY_SEPARATOR . $expectedFileName;
        if ($loOutputPath !== $finalPath) {
            rename($loOutputPath, $finalPath);
        }

        return $expectedFileName;
    }

    private function getLoOutputExtension(string $targetFormat): string
    {
        // LibreOffice uses plain extension as output name
        return $targetFormat;
    }

    // ──────────────────────────────────────────────────────────────────────────
    // PHP-only fallback (limited quality, used when LibreOffice is not installed)
    // ──────────────────────────────────────────────────────────────────────────

    private function convertDocumentFallback(string $source, string $extension, string $targetFormat, string $outputPath): string
    {
        Settings::setPdfRendererName(Settings::PDF_RENDERER_MPDF);
        Settings::setPdfRendererPath(base_path('vendor/mpdf/mpdf'));

        if ($targetFormat === 'pdf') {
            return $this->convertDocumentToPdfFallback($source, $extension, $outputPath);
        }

        if ($extension === 'pdf') {
            $phpWord = $this->extractPdfText($source);
        } elseif (in_array($extension, ['docx', 'odt', 'rtf', 'html', 'txt'])) {
            if ($extension === 'docx') {
                $this->sanitizeDocx($source);
            }
            $phpWord = IOFactory::load($source, $this->getPhpWordReaderType($extension));
        } else {
            throw new Exception("Konversi {$extension} → {$targetFormat} memerlukan LibreOffice.");
        }

        $writerType = $this->getPhpWordWriterType($targetFormat);
        $writer = IOFactory::createWriter($phpWord, $writerType);
        $writer->save($outputPath);

        return basename($outputPath);
    }

    private function convertDocumentToPdfFallback(string $source, string $extension, string $outputPath): string
    {
        if ($extension === 'docx') {
            $this->sanitizeDocx($source);
        }

        $phpWord = IOFactory::load($source, $this->getPhpWordReaderType($extension));

        // Export to HTML first, then use mPDF for better rendering
        $htmlWriter = IOFactory::createWriter($phpWord, 'HTML');
        ob_start();
        $htmlWriter->save('php://output');
        $html = ob_get_clean();

        // Strip broken images (WMF, zip://)
        $html = preg_replace('/<img[^>]+src=["\']zip:[^>]+["\'][^>]*>/i', '', $html);
        $html = preg_replace('/<img[^>]+src=["\']data:image\/wmf[^>]+["\'][^>]*>/i', '', $html);

        $css = '<style>
            @page { margin: 2.5cm; }
            body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.5; }
            table { width: 100%; border-collapse: collapse; margin: 8pt 0; }
            td, th { padding: 4pt 6pt; vertical-align: top; }
            p { margin: 4pt 0; }
        </style>';
        $html = $css . $html;

        $mpdf = new \Mpdf\Mpdf([
            'margin_left'   => 25,
            'margin_right'  => 25,
            'margin_top'    => 25,
            'margin_bottom' => 25,
            'default_font'  => 'arial',
        ]);
        $mpdf->WriteHTML($html);
        $mpdf->Output($outputPath, \Mpdf\Output\Destination::FILE);

        return basename($outputPath);
    }

    private function extractPdfText(string $source): \PhpOffice\PhpWord\PhpWord
    {
        $parser = new \Smalot\PdfParser\Parser();
        $pdf = $parser->parseFile($source);

        $phpWord = new \PhpOffice\PhpWord\PhpWord();
        $phpWord->setDefaultFontName('Arial');
        $phpWord->setDefaultFontSize(11);

        $section = $phpWord->addSection([
            'marginLeft'   => 1440,
            'marginRight'  => 1440,
            'marginTop'    => 1440,
            'marginBottom' => 1440,
        ]);

        foreach ($pdf->getPages() as $i => $page) {
            $text = $page->getText();
            $lines = explode("\n", $text);
            foreach ($lines as $line) {
                $section->addText(htmlspecialchars($line), ['size' => 11]);
            }
            if ($i < count($pdf->getPages()) - 1) {
                $section->addPageBreak();
            }
        }

        return $phpWord;
    }

    // ──────────────────────────────────────────────────────────────────────────
    // Image conversions
    // ──────────────────────────────────────────────────────────────────────────

    private function convertImage(string $source, string $format, string $destination): string
    {
        $info = getimagesize($source);
        if (!$info) {
            throw new Exception("File bukan merupakan gambar yang valid.");
        }

        switch ($info[2]) {
            case IMAGETYPE_JPEG: $image = imagecreatefromjpeg($source); break;
            case IMAGETYPE_PNG:  $image = imagecreatefrompng($source);  break;
            case IMAGETYPE_WEBP: $image = imagecreatefromwebp($source); break;
            default: throw new Exception("Tipe gambar tidak didukung.");
        }

        switch ($format) {
            case 'jpg':  imagejpeg($image, $destination, 90); break;
            case 'png':  imagepng($image, $destination);       break;
            case 'webp': imagewebp($image, $destination);      break;
        }

        imagedestroy($image);
        return basename($destination);
    }

    private function convertImageToPdf(string $source, string $extension, string $destination): string
    {
        $dompdf = new Dompdf();
        $mimeType = $extension === 'jpg' ? 'jpeg' : $extension;
        $imageData = base64_encode(file_get_contents($source));
        $html = '<html><body style="margin:0;padding:0"><img src="data:image/' . $mimeType . ';base64,' . $imageData . '" style="width:100%;max-width:100%"></body></html>';
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();
        file_put_contents($destination, $dompdf->output());
        return basename($destination);
    }

    private function convertImageToDocument(string $source, string $targetFormat, string $destination): string
    {
        $phpWord = new \PhpOffice\PhpWord\PhpWord();
        $section = $phpWord->addSection();
        $section->addImage($source, ['width' => 500, 'wrappingStyle' => 'inline']);
        $writer = IOFactory::createWriter($phpWord, $this->getPhpWordWriterType($targetFormat));
        $writer->save($destination);
        return basename($destination);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // Helpers
    // ──────────────────────────────────────────────────────────────────────────

    private function sanitizeDocx(string $source): void
    {
        $zip = new \ZipArchive();
        if ($zip->open($source) !== TRUE) return;

        $relsFile = 'word/_rels/document.xml.rels';
        $relsContent = $zip->getFromName($relsFile);

        if ($relsContent) {
            $newRels = preg_replace('/<Relationship [^>]*Target="media\/[^">]+\.wmf"[^>]*\/>/i', '', $relsContent);
            if ($newRels !== $relsContent) {
                $zip->addFromString($relsFile, $newRels);
            }
        }
        $zip->close();
    }

    private function getPhpWordReaderType(string $extension): string
    {
        return match($extension) {
            'docx'  => 'Word2007',
            'odt'   => 'ODT',
            'rtf'   => 'RTF',
            'html'  => 'HTML',
            'txt'   => 'TXT',
            default => 'Word2007',
        };
    }

    private function getPhpWordWriterType(string $format): string
    {
        return match($format) {
            'docx'  => 'Word2007',
            'odt'   => 'ODT',
            'rtf'   => 'RTF',
            'html'  => 'HTML',
            'txt'   => 'TXT',
            default => 'Word2007',
        };
    }
}
