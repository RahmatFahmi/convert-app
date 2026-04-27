import React, { useState, useEffect } from 'react';

const AppLayout = ({ children, activeCategory, onCategoryChange }) => {
    const [isDarkMode, setIsDarkMode] = useState(true); // Default to dark mode for neon effect
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    const navigation = [
        { id: 'image', name: 'Image Converter', icon: '🖼️' },
        { id: 'document', name: 'Document Converter', icon: '📝' },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
            {/* Sidebar */}
            <aside 
                className={`fixed top-0 left-0 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 z-50 ${isSidebarOpen ? 'w-64' : 'w-20'}`}
            >
                <div className="p-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
                    {isSidebarOpen && <span className="text-xl font-bold tracking-tight">Convertly</span>}
                </div>

                <nav className="mt-6 px-4 space-y-2">
                    {navigation.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onCategoryChange(item.id)}
                            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all group ${
                                activeCategory === item.id 
                                    ? 'bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30' 
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                        >
                            <span className="text-xl">{item.icon}</span>
                            {isSidebarOpen && (
                                <span className={`font-medium text-sm transition-colors ${
                                    activeCategory === item.id 
                                        ? 'text-indigo-600 dark:text-indigo-400' 
                                        : 'text-slate-600 dark:text-slate-400'
                                }`}>
                                    {item.name}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <span>{isSidebarOpen ? '⬅️' : '➡️'}</span>
                        {isSidebarOpen && <span className="text-sm font-medium">Collapse</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                {/* Header */}
                <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 border-b border-slate-200 dark:border-slate-800 z-40 px-8 flex items-center justify-between">
                    <h1 className="text-lg font-semibold">Dashboard</h1>
                    
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:ring-2 ring-blue-500 transition-all"
                        >
                            {isDarkMode ? '🌙' : '☀️'}
                        </button>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border-2 border-white dark:border-slate-700"></div>
                    </div>
                </header>

                <main className="p-8 max-w-7xl mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
