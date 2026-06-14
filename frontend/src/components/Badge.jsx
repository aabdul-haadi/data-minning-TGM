import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function Badge({ label, type = 'default', className }) {
  const styles = {
    Good: "bg-emerald-50 text-emerald-700 border-emerald-100",
    Moderate: "bg-amber-50 text-amber-700 border-amber-100",
    Poor: "bg-rose-50 text-rose-700 border-rose-100",
    default: "bg-slate-50 text-slate-600 border-slate-100"
  };

  return (
    <span className={twMerge("px-2.5 py-0.5 rounded-full text-xs font-semibold border", styles[label] || styles.default, className)}>
      {label}
    </span>
  );
}