import React, { useState, useEffect } from 'react';

const AD_URL = 'https://www.profitablecpmratenetwork.com/z57eq6h71g?key=823d445de1122f739a01f84f916a9744';


const RecentFiles = () => {
    const [recentFiles, setRecentFiles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await fetch('/api/history');
            const data = await response.json();
            setRecentFiles(data);
        } catch (error) {
            console.error('Failed to fetch history:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="mt-12 text-center text-slate-400">Memuat riwayat...</div>;

    return (
        <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Recent Files</h3>
                <button 
                    onClick={fetchHistory}
                    className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                    Refresh
                </button>
            </div>

            {recentFiles.length === 0 ? (
                <div className="p-12 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-center text-slate-400">
                    Belum ada riwayat konversi.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recentFiles.map((file) => (
                        <div key={file.id} className="group p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center gap-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-lg">
                                📁
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-semibold truncate group-hover:text-indigo-600 transition-colors">{file.name}</h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{file.date} • {file.size}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    window.open(AD_URL, '_blank', 'noopener');
                                    const a = document.createElement('a');
                                    a.href = `/download/${file.name}`;
                                    a.download = '';
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                                title="Download"
                            >
                                ⬇️
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RecentFiles;
