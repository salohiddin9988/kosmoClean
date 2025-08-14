
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary';
    size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ children, className, variant = 'primary', size = 'md', ...props }) => {
    const baseClasses = "inline-flex items-center justify-center rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none transform hover:-translate-y-px";
    
    const variantClasses = {
        primary: "bg-cyan-500 hover:bg-cyan-400 focus:ring-cyan-400 text-slate-900 shadow-md shadow-cyan-500/20 hover:shadow-lg hover:shadow-cyan-400/30",
        secondary: "bg-slate-700 hover:bg-slate-600 focus:ring-slate-500 text-slate-200 border border-slate-600 hover:border-slate-500"
    };

    const sizeClasses = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2 text-sm",
        lg: "px-6 py-3 text-base"
    };

    return (
        <button className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`} {...props}>
            {children}
        </button>
    );
};