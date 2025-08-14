
import React from 'react';

// A dynamic icon representing monitoring (pulse) and management (cycle).
// This is designed to closely match the user's latest request image.
const DynamicCycleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9 text-[#00e5ff]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}>
         <defs>
            <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00e5ff" />
                <stop offset="100%" stopColor="#00c5dd" />
            </linearGradient>
            <filter id="iconGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>
        
        {/* The pulse/graph line */}
        <path stroke="url(#iconGradient)" strokeLinecap="round" strokeLinejoin="round" d="M8.25 12H9l1.5-3 3 6 1.5-3h.75" />
        
        {/* The dynamic, non-closed circular path with arrows */}
        <g style={{ filter: 'url(#iconGlow)' }} stroke="url(#iconGradient)">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.954 15.424A8.25 8.25 0 0112 20.25a8.25 8.25 0 01-7.954-4.826" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.046 8.576A8.25 8.25 0 0112 3.75a8.25 8.25 0 017.954 4.826" />
            
            {/* Arrowheads for the cycle path */}
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.75l-1.5-1.5M21.75 14.25l-1.5 1.5" />
        </g>
    </svg>
);


const Header: React.FC<{children: React.ReactNode}> = ({children}) => {
    return (
        <header className="bg-slate-900/75 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-700/50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-3">
                        <DynamicCycleIcon />
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-50 tracking-tight">
                            Kosmik Chiqindilarni Boshqarish Platformasi
                        </h1>
                    </div>
                    <nav>
                        {children}
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;