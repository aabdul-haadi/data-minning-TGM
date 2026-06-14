import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity, LayoutDashboard, BrainCircuit,
  Search, LineChart, MapPin, Info, Cpu,
} from 'lucide-react';

const NAV_MAIN = [
  { to: '/',             icon: LayoutDashboard, label: 'Overview'     },
  { to: '/predict',      icon: BrainCircuit,    label: 'Predict'      },
  { to: '/explore',      icon: Search,          label: 'Explore'      },
  { to: '/classifiers',  icon: Cpu,             label: 'Classifiers'  },
  { to: '/regression',   icon: LineChart,       label: 'Regression'   },
  { to: '/per-location', icon: MapPin,          label: 'Per-Location' },
];

const NAV_INFO = [
  { to: '/about', icon: Info, label: 'About' },
];

function SidebarItem({ to, icon: Icon, label }) {
  const { pathname } = useLocation();
  const active = pathname === to;

  return (
    <Link
      to={to}
      className={`
        group relative flex items-center gap-3 px-4 py-2.5 rounded-xl
        font-medium text-sm transition-all duration-200 ease-out
        ${active
          ? 'nav-active text-sky-700'
          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80'}
      `}
    >
      {/* icon bubble */}
      <span className={`
        flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200
        ${active
          ? 'bg-sky-500 text-white shadow-md shadow-sky-200'
          : 'bg-slate-100 text-slate-400 group-hover:bg-sky-50 group-hover:text-sky-500'}
      `}>
        <Icon size={15} />
      </span>

      {label}

      {/* active dot */}
      {active && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
      )}
    </Link>
  );
}

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200/70 flex flex-col h-full shadow-[4px_0_24px_rgba(14,165,233,0.06)]">

      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
        <div className="relative">
          <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-sky-200 animate-float">
            <Activity className="text-white" size={20} />
          </div>
          {/* glow ring */}
          <span className="absolute inset-0 rounded-xl bg-sky-400 opacity-20 animate-ping-slow" />
        </div>
        <div>
          <h1 className="text-sm font-black text-slate-900 leading-tight">
            AirIoT <span className="text-gradient">Intel</span>
          </h1>
          <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-widest mt-0.5">
            Air Quality · IoT · ML
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">
          Dashboard
        </p>
        <div className="stagger space-y-0.5">
          {NAV_MAIN.map(n => <SidebarItem key={n.to} {...n} />)}
        </div>

        <div className="my-3 mx-4 border-t border-slate-100" />

        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">
          Info
        </p>
        <div className="stagger space-y-0.5">
          {NAV_INFO.map(n => <SidebarItem key={n.to} {...n} />)}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-slate-100 bg-gradient-to-r from-sky-50/50 to-teal-50/50">
        <p className="text-[9px] text-slate-400 text-center font-medium">
          v1.0.0 · Tehreem Ghulam Muhammad
        </p>
      </div>
    </aside>
  );
}
