import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import MobileMenu from './MobileMenu';
import { AlertCircle, Loader2, Wifi, WifiOff, RefreshCw } from 'lucide-react';

/* Pages that are always accessible even when the backend is offline */
const OFFLINE_OK = ['/about'];

export default function DashboardLayout({
  children, backendDown, initializing, backendError, version,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const [pageKey, setPageKey] = useState(pathname);
  const prevPath = useRef(pathname);

  /* trigger re-mount animation on every route change */
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      setPageKey(pathname);
    }
  }, [pathname]);

  const offlineAllowed = OFFLINE_OK.includes(pathname);

  /* decide what to render in the main area */
  const renderContent = () => {
    /* always render About regardless of backend state */
    if (offlineAllowed) return <Animated key={pageKey}>{children}</Animated>;

    if (backendDown)    return <OfflineBanner />;
    if (backendError)   return <ErrorBanner msg={backendError} />;
    if (initializing)   return <InitBanner />;
    return <Animated key={pageKey}>{children}</Animated>;
  };

  return (
    <div className="flex h-screen bg-[#F0F6FF] text-slate-800 overflow-hidden font-sans">

      {/* ── Decorative background blobs ─────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden>
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-sky-100/60 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[420px] h-[420px] bg-teal-100/50 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-cyan-100/30 rounded-full blur-3xl" />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex shrink-0">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      <MobileMenu isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          backendDown={backendDown}
          initializing={initializing}
          backendError={backendError}
          version={version}
        />

        {/* Offline banner ribbon (non-blocking) */}
        {backendDown && !offlineAllowed && (
          <div className="shrink-0 overflow-hidden bg-rose-600 text-white text-[11px] font-semibold h-7 flex items-center">
            <div className="flex gap-10 animate-marquee whitespace-nowrap">
              {Array(6).fill('⚡ Backend offline — start uvicorn backend.main:app --port 8000 to enable live data').map((t, i) => (
                <span key={i} className="mx-8">{t}</span>
              ))}
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto focus:outline-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ── Page animation wrapper ─────────────────────────────────────────────── */
function Animated({ children }) {
  return (
    <div className="page-enter">
      {children}
    </div>
  );
}

/* ── Offline state ──────────────────────────────────────────────────────── */
function OfflineBanner() {
  return (
    <div className="page-enter flex flex-col items-center justify-center min-h-[65vh]">
      <div className="relative mb-8">
        <div className="w-24 h-24 bg-gradient-to-br from-rose-100 to-rose-50 rounded-3xl flex items-center justify-center shadow-card-3d">
          <WifiOff size={40} className="text-rose-400" />
        </div>
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-2 border-white" />
      </div>

      <h2 className="text-2xl font-black text-slate-900 mb-2">Backend Unreachable</h2>
      <p className="text-slate-500 text-sm text-center max-w-sm leading-relaxed mb-6">
        The ML core at <code className="bg-slate-100 px-2 py-0.5 rounded text-rose-600 text-xs">localhost:8000</code> isn't responding.
        Start it with the command below, then this page will auto-refresh.
      </p>

      <div className="bg-slate-900 text-emerald-400 text-xs font-mono rounded-2xl px-6 py-4 shadow-card-3d mb-6 select-all">
        uvicorn backend.main:app --reload --port 8000
      </div>

      <p className="text-xs text-slate-400 flex items-center gap-1.5">
        <RefreshCw size={11} className="animate-spin" /> Auto-checking every 5 s…
      </p>

      {/* divider */}
      <div className="mt-10 flex items-center gap-3 text-slate-300 text-xs">
        <div className="h-px w-16 bg-slate-200" />
        Or browse the About tab — it works offline
        <div className="h-px w-16 bg-slate-200" />
      </div>
    </div>
  );
}

/* ── Initializing state ─────────────────────────────────────────────────── */
function InitBanner() {
  return (
    <div className="page-enter flex flex-col items-center justify-center min-h-[65vh]">
      <div className="relative mb-8">
        <div className="w-24 h-24 bg-gradient-to-br from-sky-100 to-teal-50 rounded-3xl flex items-center justify-center shadow-card-3d">
          <Loader2 size={40} className="text-sky-500 animate-spin" />
        </div>
        <span className="absolute -top-1 -right-1 flex">
          <span className="w-4 h-4 bg-amber-400 rounded-full border-2 border-white animate-ping" />
          <span className="absolute w-4 h-4 bg-amber-400 rounded-full border-2 border-white" />
        </span>
      </div>

      <h2 className="text-2xl font-black text-slate-900 mb-2">Training ML Models</h2>
      <p className="text-slate-500 text-sm text-center max-w-sm leading-relaxed mb-8">
        Loading 50 sensor nodes and training 4 classifiers + 2 regressors.
        This takes about 60–90 seconds on first run.
      </p>

      {/* animated progress steps */}
      <div className="space-y-3 w-full max-w-xs">
        {[
          'Reading 50 ThingSpeak CSV files',
          'Normalising sensor columns',
          'Labelling AQI categories',
          'Training classifiers (RF, DT, LR, KNN)',
          'Training regressors',
        ].map((step, i) => (
          <div key={step} className="flex items-center gap-3" style={{ animationDelay: `${i * 120}ms` }}>
            <div className="w-5 h-5 rounded-full border-2 border-sky-300 flex items-center justify-center shrink-0">
              <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            </div>
            <span className="text-xs text-slate-500">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Error state ─────────────────────────────────────────────────────────── */
function ErrorBanner({ msg }) {
  return (
    <div className="page-enter flex flex-col items-center justify-center min-h-[65vh]">
      <div className="w-24 h-24 bg-gradient-to-br from-rose-100 to-orange-50 rounded-3xl flex items-center justify-center shadow-card-3d mb-8">
        <AlertCircle size={40} className="text-rose-500" />
      </div>
      <h2 className="text-2xl font-black text-slate-900 mb-2">Initialization Failed</h2>
      <p className="text-slate-500 text-sm text-center max-w-sm leading-relaxed mb-4">
        The backend encountered an error during startup:
      </p>
      <code className="bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-xl px-4 py-3 max-w-md text-center break-all">
        {msg}
      </code>
      <p className="text-xs text-slate-400 mt-6 flex items-center gap-1.5">
        <RefreshCw size={11} className="animate-spin" /> Auto-checking every 5 s…
      </p>
    </div>
  );
}
