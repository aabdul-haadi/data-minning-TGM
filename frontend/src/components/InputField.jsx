import React from 'react';
import { twMerge } from 'tailwind-merge';

export default function InputField({ label, icon, value, onChange, type = 'number', className, ...props }) {
  return (
    <div className={twMerge("relative", className)}>
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      <div className="relative">
        {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">{icon}</div>}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={twMerge("block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm", icon ? 'pl-10' : 'pl-3')}
          {...props}
        />
      </div>
    </div>
  );
}