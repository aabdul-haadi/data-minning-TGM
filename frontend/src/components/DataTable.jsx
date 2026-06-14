import React from 'react'; // Moved to components

export default function DataTable({ headers, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="text-slate-400 text-xs uppercase tracking-wider font-bold">
          <tr>
            {headers.map((h, i) => <th key={i} className="pb-4 px-2">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
              {row.map((cell, j) => <td key={j} className="py-4 px-2 text-sm text-slate-600">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}