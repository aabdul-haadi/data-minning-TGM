import React from 'react';
import { Menu, AlertCircle, Loader2, CheckCircle2, Wind } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/':             { title: 'Overview',     sub: 'Dataset statistics and air quality distribution' },
  '/predict':      { title: 'Predict',      sub: 'Real-time AQI inference with confidence scores'  },
  '/explore':      { title: 'Explore',      sub: 'Scatter plots, histograms and correlation heatmap'},
  '/classifiers':  { title: 'Classifiers',  sub: 'Model accuracy, F1-score and confusion matrix'   },
  '/regression':   { title: 'Regression',   sub: 'PM2.5 estimation — predicted vs actual'          },
  '/per-location': { title: 'Per-Location', sub: 'Accuracy breakdown across 49 sensor nodes'       },
  '/about':        { title: 'About',        sub: 'Project overview, pipeline and tech stack'        },
};

export default function Navbar({ onMenuClick, backendDown, initializing, backendError, version }) {
  const { pathname } = useLocation();
  const page = PAGE_TITLES[pathname] ?? { title: 'Dashboard', sub: '' };

  return (
    <header className="glass border-b border-white/60 h-16 flex items-center justify-between px-5 lg:px-8 sticky top-0 z-40 shrink-0">

      <div className="flex items-center gap-3">
        {/* Mobile burger */}
        <button
          onClick={onMenuClick}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-600 transition-colors"
        >
          <Menu size={18} />
        </button>

        {/* Page title */}
        <div>
          <div className="flex items-center gap-2">
            <Wind size={14} className="text-sky-500" />
            <h2 className="text-sm font-black text-slate-900 tracking-tight">{page.title}</h2>
          </div>
          <p className="text-[10px] text-slate-400 hidden sm:block leading-tight">{page.sub}</p>
        </div>
      </div>

      {/* Right — status chips */}
      <div className="flex items-center gap-2">
        {backendDown && (
          <StatusChip color="rose" pulse>
            <AlertCircle size={12} /> Offline
          </StatusChip>
        )}
        {!backendDown && initializing && !backendError && (
          <StatusChip color="amber">
            <Loader2 size={12} className="animate-spin" /> Training…
          </StatusChip>
        )}
        {!backendDown && !initializing && !backendError && (
          <StatusChip color="emerald">
            <CheckCircle2 size={12} /> Live
            {version && <span className="opacity-60 font-normal">v{version}</span>}
          </StatusChip>
        )}
        {!backendDown && backendError && (
          <StatusChip color="rose">
            <AlertCircle size={12} /> Error
          </StatusChip>
        )}
      </div>
    </header>
  );
}

function StatusChip({ color, pulse = false, children }) {
  const map = {
    rose:    'bg-rose-50    text-rose-600    border-rose-100',
    amber:   'bg-amber-50   text-amber-600   border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  };
  return (
    <div className={`
      flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold
      shadow-sm transition-all ${map[color]} ${pulse ? 'animate-pulse' : ''}
    `}>
      {children}
    </div>
  );
}
