import React, { useState } from 'react';
import { Loader2, ZoomIn, AlertTriangle } from 'lucide-react';

export default function ChartCard({ title, subtitle, imageUrl, isLoading }) {
  const [imgError, setImgError] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  return (
    <>
      <div className="card-3d bg-white rounded-3xl border border-slate-200/70 shadow-sm overflow-hidden animate-slide-up">
        {/* header */}
        <div className="px-6 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">{title}</h3>
              {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
            {!isLoading && !imgError && (
              <button
                onClick={() => setZoomed(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-sky-50 hover:text-sky-500 transition-colors"
                aria-label="Zoom"
              >
                <ZoomIn size={15} />
              </button>
            )}
          </div>
        </div>

        {/* image area */}
        <div className="relative min-h-[260px] flex items-center justify-center bg-gradient-to-br from-slate-50 to-sky-50/30 p-3">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <Loader2 size={28} className="animate-spin text-sky-400" />
              <span className="text-xs">Generating chart…</span>
            </div>
          ) : imgError ? (
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                <AlertTriangle size={22} className="text-amber-400" />
              </div>
              <p className="text-xs text-center max-w-[180px] leading-relaxed">
                Figure not found.<br />
                Run <code className="bg-slate-100 px-1 rounded">python backend/air_quality_analysis.py</code>
              </p>
            </div>
          ) : (
            <img
              src={imageUrl}
              alt={title}
              onError={() => setImgError(true)}
              className="max-w-full max-h-[320px] object-contain rounded-xl transition-transform duration-300 hover:scale-[1.02]"
            />
          )}
        </div>
      </div>

      {/* Zoom lightbox */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 cursor-zoom-out"
          onClick={() => setZoomed(false)}
        >
          <img
            src={imageUrl}
            alt={title}
            className="max-w-full max-h-full rounded-2xl shadow-2xl animate-count-in"
          />
        </div>
      )}
    </>
  );
}
