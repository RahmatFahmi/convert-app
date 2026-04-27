import React from 'react';

const RulesModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-black tracking-tight">Panduan & Aturan</h2>
                            <p className="text-sm text-slate-500 mt-1">Gunakan aplikasi dengan optimal dengan mengikuti aturan berikut.</p>
                        </div>
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {/* Rule 1 */}
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex-shrink-0 flex items-center justify-center font-bold">1</div>
                            <div>
                                <h4 className="font-bold text-slate-800 dark:text-white">Format yang Didukung</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    <strong>Image:</strong> JPG, PNG, WEBP, PDF, DOCX.<br/>
                                    <strong>Document:</strong> PDF, DOCX, ODT, RTF, HTML, TXT.
                                </p>
                            </div>
                        </div>

                        {/* Rule 2 */}
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex-shrink-0 flex items-center justify-center font-bold">2</div>
                            <div>
                                <h4 className="font-bold text-slate-800 dark:text-white">Batas Ukuran File</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    Setiap file yang diupload maksimal berukuran <strong>50 MB</strong>.
                                </p>
                            </div>
                        </div>

                        {/* Rule 3 */}
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex-shrink-0 flex items-center justify-center font-bold">3</div>
                            <div>
                                <h4 className="font-bold text-slate-800 dark:text-white">Batch Processing</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    Anda bisa mengupload banyak file sekaligus. File akan dikonversi satu per satu sesuai format tujuan yang dipilih.
                                </p>
                            </div>
                        </div>

                        {/* Rule 4 */}
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex-shrink-0 flex items-center justify-center font-bold">4</div>
                            <div>
                                <h4 className="font-bold text-slate-800 dark:text-white">Keamanan Data</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    File Anda diproses di server lokal dan tidak akan dibagikan ke pihak ketiga. File akan otomatis dihapus secara berkala dari server.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 flex justify-end">
                        <button 
                            onClick={onClose}
                            className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/30"
                        >
                            Saya Mengerti
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RulesModal;
