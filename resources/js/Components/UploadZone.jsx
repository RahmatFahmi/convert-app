import React, { useState } from 'react';

const UploadZone = ({ onFileSelect }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            onFileSelect(files);
        }
    };

    return (
        <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
                relative group cursor-pointer
                border-2 border-dashed rounded-3xl p-12
                flex flex-col items-center justify-center gap-4
                transition-all duration-500 ease-out
                ${isDragging 
                    ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10 scale-[1.01]' 
                    : 'border-slate-300 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-900/50'}
            `}
        >
            <div className={`
                w-20 h-20 rounded-2xl flex items-center justify-center
                bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400
                group-hover:scale-110 transition-transform duration-500
                shadow-xl shadow-indigo-500/10
            `}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
            </div>

            <div className="text-center">
                <h3 className="text-xl font-bold mb-1">Pilih file untuk dikonversi</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mx-auto">
                    Tarik dan lepas file di sini, atau klik tombol di bawah (Bisa lebih dari 1 file)
                </p>
            </div>

            <div className="relative overflow-hidden rounded-xl">
                <button className="px-8 py-3 bg-indigo-600/80 dark:bg-indigo-500/20 backdrop-blur-md hover:bg-indigo-600 dark:hover:bg-indigo-500/30 text-white border border-white/10 dark:border-indigo-500/30 rounded-xl font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 z-10">
                    Pilih File
                </button>
            </div>

            <input 
                type="file" 
                multiple
                className="absolute inset-0 opacity-0 cursor-pointer" 
                onChange={(e) => e.target.files.length > 0 && onFileSelect(Array.from(e.target.files))}
            />

            {/* Subtle background decoration */}
            <div className="absolute top-4 right-4 text-xs font-mono text-slate-300 dark:text-slate-800 pointer-events-none select-none">
                PNG, PDF, DOCX, JPG...
            </div>
        </div>
    );
};

export default UploadZone;
