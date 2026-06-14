import React from 'react';

export default function StatCard({ title, value, icon, color, bg }) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 ${bg} ${color} rounded-2xl flex items-center justify-center mb-4`}>{icon}</div>
      <div className="text-slate-500 text-sm font-semibold">{title}</div>
      <div className="text-2xl font-black text-slate-900 mt-1">{value}</div>
    </div>
  );
}