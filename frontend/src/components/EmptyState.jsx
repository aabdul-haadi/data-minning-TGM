import React from 'react';
import { Frown } from 'lucide-react';

export default function EmptyState({ message = "No data available.", icon: Icon = Frown }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl shadow-sm border border-slate-200 text-center text-slate-500">
      <div className="p-4 bg-slate-50 rounded-full mb-4">
        <Icon size={32} className="text-slate-400" />
      </div>
      <p className="text-lg font-medium">{message}</p>
      <p className="text-sm mt-2">Please check your data sources or try again later.</p>
    </div>
  );
}