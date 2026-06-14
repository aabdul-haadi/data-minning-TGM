import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loader({ size = 32 }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 text-sky-600">
      <Loader2 size={size} className="animate-spin" />
      <span className="text-sm font-medium text-slate-500">Loading data…</span>
    </div>
  );
}
