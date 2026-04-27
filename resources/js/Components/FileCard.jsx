import React from 'react';

const AD_URL = 'https://www.profitablecpmratenetwork.com/z57eq6h71g?key=823d445de1122f739a01f84f916a9744';


const FileCard = ({ file, progress, status, download_url }) => {
    const handleDownload = (url) => {
        // Open ad in new tab for monetization
        window.open(AD_URL, '_blank', 'noopener');
        // Trigger actual download
        const a = document.createElement('a');
        a.href = url;
        a.download = '';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-2xl">
                    📄
                </div>
                
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                        <h4 className="font-semibold text-sm truncate pr-4">{file.name}</h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            status === 'completed' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                            status === 'converting' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' :
                            'bg-slate-100 text-slate-500 dark:bg-slate-800'
                        }`}>
                            {status}
                        </span>
                    </div>
                    
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>

                    {/* Progress Bar */}
                    <div className="relative h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                            className={`absolute top-0 left-0 h-full transition-all duration-500 ease-out ${
                                status === 'completed' ? 'bg-green-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    {status === 'completed' ? (
                        <button
                            onClick={() => handleDownload(download_url)}
                            className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                            title="Download"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                        </button>
                    ) : (
                        <button className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                            ✕
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FileCard;
