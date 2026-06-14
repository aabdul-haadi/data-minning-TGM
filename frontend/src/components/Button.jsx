import React from 'react';
import { Loader2 } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export default function Button({ children, onClick, isLoading, className, type = 'button', ...props }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isLoading}
      className={twMerge("inline-flex items-center justify-center px-4 py-2 bg-sky-600 text-white font-semibold rounded-xl shadow-md shadow-sky-200 hover:bg-sky-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed", className)}
      {...props}
    >
      {isLoading && <Loader2 className="animate-spin mr-2" size={18} />}
      {children}
    </button>
  );
}