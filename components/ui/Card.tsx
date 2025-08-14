import React from 'react';

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <div className={`bg-slate-800/60 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-lg shadow-black/20 transition-all duration-300 hover:border-slate-600/90 hover:shadow-cyan-950/20 ${className}`}>
        {children}
    </div>
);

const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <div className={`p-4 sm:p-6 border-b border-slate-700/80 ${className}`}>
        {children}
    </div>
);

const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <h3 className={`text-xl font-semibold text-slate-100 ${className}`}>
        {children}
    </h3>
);

const CardDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <p className={`text-sm text-slate-400 mt-2 ${className}`}>
        {children}
    </p>
);

const CardContent = React.forwardRef<HTMLDivElement, { children: React.ReactNode; className?: string }>(({ className, children }, ref) => (
    <div ref={ref} className={`p-4 sm:p-6 ${className}`}>
        {children}
    </div>
));
CardContent.displayName = "CardContent";

export { Card, CardHeader, CardTitle, CardDescription, CardContent };