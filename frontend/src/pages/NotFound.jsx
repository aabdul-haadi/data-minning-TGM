import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-10 text-center">
      <h1 className="text-6xl font-black text-slate-200 mb-4">404</h1>
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Page Not Found</h2>
      <p className="text-slate-500 mb-8">The page you are looking for doesn't exist.</p>
      <Link to="/" className="px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold shadow-lg shadow-sky-200 hover:bg-sky-700 transition-all">
        Back to Dashboard
      </Link>
    </div>
  );
}