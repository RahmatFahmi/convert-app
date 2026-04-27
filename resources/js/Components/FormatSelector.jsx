import React from 'react';

const FormatSelector = ({ category, selectedFormat, onFormatSelect }) => {
    const formats = {
        image: [
            { id: 'jpg', name: 'JPG', icon: '🖼️' },
            { id: 'png', name: 'PNG', icon: '🖼️' },
            { id: 'webp', name: 'WEBP', icon: '🌐' },
            { id: 'pdf', name: 'PDF', icon: '📄' },
            { id: 'docx', name: 'DOCX', icon: '📝' },
        ],
        document: [
            { id: 'pdf', name: 'PDF', icon: '📄' },
            { id: 'docx', name: 'DOCX', icon: '📝' },
            { id: 'odt', name: 'ODT', icon: '📄' },
            { id: 'rtf', name: 'RTF', icon: '📄' },
            { id: 'html', name: 'HTML', icon: '🌐' },
            { id: 'txt', name: 'TXT', icon: '🗒️' },
        ],
    };

    const currentFormats = formats[category] || [];

    return (
        <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-indigo-500/20 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-500">
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 dark:text-indigo-400/60 mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                Convert To
            </h4>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {currentFormats.map((format) => (
                    <button
                        key={format.id}
                        onClick={() => onFormatSelect(format.id)}
                        className={`
                            flex flex-col items-center gap-3 p-4 rounded-2xl transition-all relative overflow-hidden group
                            ${selectedFormat === format.id 
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 scale-105' 
                                : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-indigo-500/50 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'}
                        `}
                    >
                        <span className="text-2xl group-hover:scale-125 transition-transform duration-500">{format.icon}</span>
                        <span className="text-xs font-bold">{format.name}</span>
                        
                        {selectedFormat === format.id && (
                            <div className="absolute top-1 right-1">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default FormatSelector;
