import React from 'react';

export default function StatCard({ title, value, icon, color, bg, delay = 0 }) {
  return (
    <div
      className="card-3d bg-white rounded-3xl border border-slate-200/70 p-6 shadow-sm animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* icon bubble */}
      <div className={`w-12 h-12 ${bg} ${color} rounded-2xl flex items-center justify-center mb-4 shadow-sm`}>
        {icon}
      </div>

      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-slate-900 animate-count-in">{value ?? '—'}</p>

      {/* shimmer accent line */}
      <div className="mt-4 h-0.5 rounded-full bg-gradient-to-r from-sky-200 via-teal-200 to-transparent" />
    </div>
  );
}
