import React from 'react'; // Moved to components
import { AlertCircle } from 'lucide-react';

export default function Alert({ type = 'error', message }) {
  const styles = {
    error: "bg-rose-50 border-rose-100 text-rose-700",
    warning: "bg-amber-50 border-amber-100 text-amber-700"
  };
  return (
    <div className={`flex items-center gap-3 p-4 rounded-2xl border ${styles[type]}`}>
      <AlertCircle size={20} />
      <span className="font-medium text-sm">{message}</span>
    </div>
  );
}