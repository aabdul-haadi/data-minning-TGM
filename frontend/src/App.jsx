import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { healthCheck } from './api/api';

// Components for Pages
import Overview from './pages/Overview';
import Predict from './pages/Predict';
import Explore from './pages/Explore';
import Classifiers from './pages/Classifiers';
import Regression from './pages/Regression';
import PerLocation from './pages/PerLocation';
import About from './pages/About';
import NotFound from './pages/NotFound';
import DashboardLayout from './components/DashboardLayout';

const SidebarItem = ({ to, icon: Icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-sky-50 text-sky-700 shadow-sm border border-sky-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      <Icon size={18} className={isActive ? 'text-sky-600' : 'text-slate-400'} />
      <span className="font-medium">{label}</span>
    </Link>
  );
};

export default function App() {
  const [backendDown, setBackendDown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);
  const [backendError, setBackendError] = useState(null); // New state for backend errors
  const [backendVersion, setBackendVersion] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const checkStatus = async () => {
      try {
        const res = await healthCheck();
        if (isMounted) {
          setBackendDown(false);
          setInitializing(res.data.status === 'initializing'); // Backend status can be 'initializing', 'ready', or 'failed'
          setBackendError(res.data.error || null); // Capture any backend initialization errors
          setBackendVersion(res.data.version || null);
        }
      } catch (err) {
        if (isMounted) setBackendDown(true);
        if (isMounted) setBackendError("Could not connect to backend API.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };


    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Check every 5s
    return () => { isMounted = false; clearInterval(interval); };
  }, []);

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F0F6FF]">
      {/* background blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-sky-100/60 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[420px] h-[420px] bg-teal-100/50 rounded-full blur-3xl" />
      </div>
      <div className="flex flex-col items-center gap-6 animate-count-in">
        {/* icon */}
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-sky-500 to-teal-400 rounded-3xl flex items-center justify-center shadow-card-3d">
            <Activity size={36} className="text-white animate-float" />
          </div>
          <span className="absolute inset-0 rounded-3xl bg-sky-400/30 animate-ping-slow" />
        </div>
        {/* text */}
        <div className="text-center">
          <h1 className="text-2xl font-black text-slate-900">
            AirIoT <span className="text-gradient">Intelligence</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Connecting to ML core…</p>
        </div>
        {/* dots loader */}
        <div className="flex gap-2">
          {[0,1,2].map(i => (
            <span
              key={i}
              className="w-2 h-2 bg-sky-400 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <DashboardLayout 
        backendDown={backendDown} 
        initializing={initializing} 
        backendError={backendError} // Pass backend error to layout
        version={backendVersion}
      >
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/classifiers" element={<Classifiers />} />
          <Route path="/regression" element={<Regression />} />
          <Route path="/per-location" element={<PerLocation />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </DashboardLayout>
    </Router>
  );
}