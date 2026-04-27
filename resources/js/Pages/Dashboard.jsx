import React, { useState, useEffect } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import UploadZone from '@/Components/UploadZone';
import FileCard from '@/Components/FileCard';
import RecentFiles from '@/Components/RecentFiles';
import FormatSelector from '@/Components/FormatSelector';
import RulesModal from '@/Components/RulesModal';

const Dashboard = () => {
    const [activeCategory, setActiveCategory] = useState('image');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [targetFormat, setTargetFormat] = useState(null);
    const [queue, setQueue] = useState([]);
    const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

    // Reset files when category changes (optional)
    useEffect(() => {
        setTargetFormat(null);
    }, [activeCategory]);

    const handleFileSelect = (files) => {
        setSelectedFiles(files);
        setTargetFormat(null);
    };

    const handleConvert = async () => {
        if (!selectedFiles.length || !targetFormat) return;

        const formData = new FormData();
        selectedFiles.forEach(file => {
            formData.append('files[]', file);
        });
        formData.append('targetFormat', targetFormat);

        // Add to queue as "processing"
        const initialQueueItems = selectedFiles.map(file => ({
            id: Math.random().toString(36).substr(2, 9),
            file: { name: file.name, size: file.size },
            progress: 10,
            status: 'converting',
            targetFormat
        }));

        setQueue(prev => [...initialQueueItems, ...prev]);
        setSelectedFiles([]);
        setTargetFormat(null);

        try {
            const response = await fetch('/convert', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                }
            });

            const data = await response.json();

            if (data.success) {
                // Update queue with success
                setQueue(prev => prev.map(item => {
                    const result = data.files.find(f => f.original_name === item.file.name);
                    if (result) {
                        return { 
                            ...item, 
                            progress: 100, 
                            status: 'completed', 
                            download_url: result.download_url 
                        };
                    }
                    return item;
                }));
            } else {
                alert('Gagal: ' + data.message);
            }
        } catch (error) {
            console.error('Conversion error:', error);
            alert('Terjadi kesalahan saat menghubungi server.');
        }
    };

    return (
        <AppLayout activeCategory={activeCategory} onCategoryChange={setActiveCategory}>
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-indigo-500/10 text-indigo-500 rounded text-[10px] font-bold uppercase tracking-widest border border-indigo-500/20">
                                {activeCategory} Mode
                            </span>
                            <button 
                                onClick={() => setIsRulesModalOpen(true)}
                                className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-indigo-500 rounded text-[10px] font-bold uppercase tracking-widest border border-transparent hover:border-indigo-500/20 transition-all"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Rules
                            </button>
                        </div>
                        <h2 className="text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-500">
                            Konversi {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">
                            Mendukung lebih dari 50+ format file dengan teknologi cloud.
                        </p>
                    </div>
                </div>

                {/* Under Development Banner for Document Converter */}
                {activeCategory === 'document' ? (
                    <div className="flex flex-col items-center justify-center min-h-[420px] rounded-3xl border-2 border-dashed border-amber-400/40 bg-amber-500/5 dark:bg-amber-500/5 px-8 py-16 text-center animate-in fade-in zoom-in duration-500">
                        {/* Animated Icon */}
                        <div className="relative mb-8">
                            <div className="w-24 h-24 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
                                </svg>
                            </div>
                            {/* Pulse rings */}
                            <div className="absolute inset-0 rounded-full border-2 border-amber-400/30 animate-ping" style={{animationDuration: '2s'}}></div>
                            <div className="absolute inset-[-8px] rounded-full border border-amber-400/15 animate-ping" style={{animationDuration: '2.5s', animationDelay: '0.5s'}}></div>
                        </div>

                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-400/10 border border-amber-400/30 rounded-full text-amber-400 text-xs font-bold uppercase tracking-widest mb-4">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block"></span>
                            Sedang Dalam Pengembangan
                        </div>

                        <h3 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white mb-3">
                            Document Converter
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto text-base leading-relaxed mb-8">
                            Fitur konversi dokumen (DOCX, PDF, ODT, RTF, dll.) sedang kami kembangkan 
                            agar memberikan hasil yang sempurna dan akurat. Nantikan pembaruan berikutnya!
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-3">
                            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm text-slate-500 dark:text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Image Converter tersedia
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-amber-400/10 border border-amber-400/20 rounded-xl text-sm text-amber-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Document Converter — Segera Hadir
                            </div>
                        </div>
                    </div>
                ) : (
                <>
                {/* Main Action Area */}
                <div className="grid grid-cols-1 gap-8">
                    
                    {/* Upload Zone */}
                    <div className={selectedFiles.length > 0 ? 'opacity-50 pointer-events-none grayscale blur-[2px] transition-all' : 'transition-all'}>
                        <UploadZone onFileSelect={handleFileSelect} />
                    </div>

                    {/* Batch List & Format Selector */}
                    {selectedFiles.length > 0 && (
                        <div className="space-y-8 animate-in slide-in-from-top-10 duration-500">
                            {/* Selected Files List */}
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
                                <div className="flex items-center justify-between mb-4 px-2">
                                    <h4 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                        📄 Selected Files ({selectedFiles.length})
                                    </h4>
                                    <button 
                                        onClick={() => setSelectedFiles([])}
                                        className="text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-all"
                                    >
                                        Batal Semua
                                    </button>
                                </div>
                                <div className="max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                    {selectedFiles.map((file, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                            <div className="flex items-center gap-3 truncate">
                                                <span className="text-xl">📄</span>
                                                <span className="text-sm font-medium truncate">{file.name}</span>
                                            </div>
                                            <span className="text-[10px] text-slate-400 font-mono">{(file.size / 1024).toFixed(1)} KB</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Target Format */}
                            <FormatSelector 
                                category={activeCategory} 
                                selectedFormat={targetFormat} 
                                onFormatSelect={setTargetFormat} 
                            />

                            {/* Convert Button */}
                            <div className="flex justify-center">
                                <button 
                                    onClick={handleConvert}
                                    disabled={!targetFormat}
                                    className={`
                                        group relative px-12 py-4 rounded-2xl font-black text-lg transition-all duration-500
                                        ${targetFormat 
                                            ? 'bg-indigo-600 text-white shadow-[0_0_40px_rgba(79,70,229,0.4)] hover:scale-105 active:scale-95' 
                                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-50'}
                                    `}
                                >
                                    <span className="relative z-10 flex items-center gap-3">
                                        🚀 Mulai Konversi Sekarang
                                    </span>
                                    {targetFormat && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl -z-10"></div>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                </>
                )}

                {/* Active Conversion Queue — only for image */}
                {activeCategory !== 'document' && queue.length > 0 && (
                    <section className="space-y-4 max-w-5xl mx-auto">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-xl font-bold">Proses Konversi</h3>
                            <button onClick={() => setQueue([])} className="text-xs font-bold text-slate-400 hover:text-slate-600">Hapus Semua</button>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {queue.map((item) => (
                                <FileCard 
                                    key={item.id} 
                                    file={item.file} 
                                    progress={item.progress} 
                                    status={item.status} 
                                    download_url={item.download_url}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* History Section */}
                <div className="max-w-5xl mx-auto">
                    <RecentFiles />
                </div>

                <RulesModal 
                    isOpen={isRulesModalOpen} 
                    onClose={() => setIsRulesModalOpen(false)} 
                />
            </div>
        </AppLayout>
    );
};

export default Dashboard;
