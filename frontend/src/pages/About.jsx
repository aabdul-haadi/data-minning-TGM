import React from 'react';
import {
  Wind, Thermometer, Droplets, Activity,
  BrainCircuit, LineChart, MapPin, Search,
  LayoutDashboard, Cpu, Database, Zap,
  CheckCircle2, Github, BookOpen, Layers,
  BarChart2, TreePine, Network, SlidersHorizontal,
} from 'lucide-react';

/* ── tiny reusable primitives ────────────────────────────────────────────── */
const Pill = ({ label, color = 'sky' }) => {
  const map = {
    sky:     'bg-sky-50   text-sky-600',
    teal:    'bg-teal-50  text-teal-600',
    cyan:    'bg-cyan-50  text-cyan-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    violet:  'bg-violet-50 text-violet-600',
    amber:   'bg-amber-50  text-amber-600',
    rose:    'bg-rose-50   text-rose-500',
    slate:   'bg-slate-100 text-slate-500',
    pink:    'bg-pink-50   text-pink-500',
    purple:  'bg-purple-50 text-purple-500',
  };
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${map[color] ?? map.sky}`}>
      {label}
    </span>
  );
};

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm ${className}`}>
    {children}
  </div>
);

const IconBox = ({ icon: Icon, color, bg }) => (
  <div className={`w-11 h-11 ${bg} ${color} rounded-2xl flex items-center justify-center shrink-0`}>
    <Icon size={20} />
  </div>
);

const Step = ({ n, title, desc }) => (
  <div className="flex gap-4 items-start">
    <div className="w-8 h-8 rounded-full bg-sky-600 text-white text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
      {n}
    </div>
    <div>
      <p className="font-semibold text-slate-800 leading-tight">{title}</p>
      <p className="text-sm text-slate-500 mt-0.5">{desc}</p>
    </div>
  </div>
);

/* ── data ────────────────────────────────────────────────────────────────── */
const SENSORS = [
  { icon: Wind,        label: 'PM 2.5',      desc: 'Fine particulate matter (≤2.5 µm)',  color: 'text-sky-600',     bg: 'bg-sky-50'     },
  { icon: Activity,    label: 'PM 10',       desc: 'Coarse particulate matter (≤10 µm)', color: 'text-teal-600',    bg: 'bg-teal-50'    },
  { icon: Thermometer, label: 'Temperature', desc: 'Ambient air temperature (°C)',        color: 'text-orange-500',  bg: 'bg-orange-50'  },
  { icon: Droplets,    label: 'Humidity',    desc: 'Relative humidity (%)',               color: 'text-cyan-600',    bg: 'bg-cyan-50'    },
];

const MODELS = [
  { icon: Network,          label: 'Logistic Regression',  type: 'Classifier', pill: 'sky',     desc: 'Probabilistic linear boundary — fast & interpretable'    },
  { icon: TreePine,         label: 'Decision Tree',        type: 'Classifier', pill: 'emerald', desc: 'Axis-aligned splits — fully explainable rule sets'        },
  { icon: Layers,           label: 'Random Forest',        type: 'Classifier', pill: 'teal',    desc: '50 trees, bagging ensemble — robust to noise'            },
  { icon: SlidersHorizontal,label: 'KNN',                  type: 'Classifier', pill: 'violet',  desc: 'k=5 nearest neighbours — non-parametric similarity'      },
  { icon: LineChart,        label: 'Linear Regression',    type: 'Regressor',  pill: 'amber',   desc: 'PM2.5 estimation from PM10, Temp & Humidity'             },
  { icon: BarChart2,        label: 'RF Regressor',         type: 'Regressor',  pill: 'rose',    desc: 'Ensemble regression — R² ≈ 0.998 on sampled dataset'     },
];

const PAGES = [
  { icon: LayoutDashboard, label: 'Overview',      path: '/',             desc: 'Stats, date range & AQI distribution chart',        color: 'text-sky-600',    bg: 'bg-sky-50'    },
  { icon: BrainCircuit,    label: 'Predict',       path: '/predict',      desc: 'Real-time AQI inference with confidence scores',     color: 'text-violet-600', bg: 'bg-violet-50' },
  { icon: Search,          label: 'Explore',       path: '/explore',      desc: 'Scatter plots, histograms & correlation heatmap',    color: 'text-teal-600',   bg: 'bg-teal-50'   },
  { icon: Cpu,             label: 'Classifiers',   path: '/classifiers',  desc: 'Accuracy, F1, precision & confusion matrix',        color: 'text-emerald-600',bg: 'bg-emerald-50'},
  { icon: LineChart,       label: 'Regression',    path: '/regression',   desc: 'Predicted vs actual PM2.5, MAE & RMSE scores',      color: 'text-amber-600',  bg: 'bg-amber-50'  },
  { icon: MapPin,          label: 'Per-Location',  path: '/per-location', desc: 'Node-by-node accuracy breakdown across 50 sensors', color: 'text-rose-600',   bg: 'bg-rose-50'   },
];

const AQI_BANDS = [
  { label: 'Good',     range: 'PM2.5 ≤ 50 µg/m³',   color: 'bg-emerald-400', text: 'text-emerald-700', bg: 'bg-emerald-50', desc: 'Air quality is satisfactory; no health risk.' },
  { label: 'Moderate', range: '51 – 100 µg/m³',      color: 'bg-amber-400',   text: 'text-amber-700',   bg: 'bg-amber-50',   desc: 'Acceptable; sensitive groups may notice effects.' },
  { label: 'Poor',     range: 'PM2.5 > 100 µg/m³',   color: 'bg-rose-400',    text: 'text-rose-700',    bg: 'bg-rose-50',    desc: 'Health alert — everyone may be affected.' },
];

const STACK = [
  { label: 'FastAPI',      pill: 'sky',     desc: 'Async REST backend, auto-docs at /docs' },
  { label: 'scikit-learn', pill: 'teal',    desc: 'All ML models — classifiers & regressors' },
  { label: 'pandas',       pill: 'cyan',    desc: 'Data ingestion, cleaning & statistics' },
  { label: 'React 18',     pill: 'violet',  desc: 'Component-driven UI with hooks' },
  { label: 'Vite 6',       pill: 'emerald', desc: 'Lightning-fast HMR dev server & bundler' },
  { label: 'Tailwind 3',   pill: 'amber',   desc: 'Utility-first CSS — zero custom stylesheets' },
  { label: 'Axios',        pill: 'rose',    desc: 'HTTP client for all API calls' },
  { label: 'Lucide React', pill: 'slate',   desc: 'Crisp, consistent icon set (500+ icons)' },
];

/* ── page ────────────────────────────────────────────────────────────────── */
export default function About() {
  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-5xl mx-auto pb-10">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-sky-600 via-sky-500 to-teal-400 rounded-3xl p-10 text-white shadow-xl shadow-sky-200">
        {/* decorative circles */}
        <div className="absolute -top-12 -right-12 w-56 h-56 bg-white/10 rounded-full" />
        <div className="absolute -bottom-10 -left-6 w-40 h-40 bg-white/10 rounded-full" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
          <div className="p-4 bg-white/20 backdrop-blur rounded-2xl w-fit">
            <Activity size={40} className="text-white" />
          </div>
          <div>
            <p className="text-sky-100 text-xs font-bold uppercase tracking-widest mb-1">About this project</p>
            <h1 className="text-3xl font-black leading-tight">AirIoT Intelligence Dashboard</h1>
            <p className="text-sky-100 mt-2 text-sm max-w-xl leading-relaxed">
              Machine learning–powered air quality classification and sensor analytics across 50 IoT sensor nodes.
              Classifies PM2.5 levels in real-time using four classifier models and two regression estimators.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Pill label="Python 3.11" color="sky" />
              <Pill label="FastAPI" color="teal" />
              <Pill label="React 18" color="cyan" />
              <Pill label="scikit-learn" color="emerald" />
              <Pill label="50 Sensor Nodes" color="violet" />
            </div>
          </div>
        </div>
      </div>

      {/* ── AQI Classification bands ──────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<Wind size={18}/>} title="AQI Classification" subtitle="How air quality is labelled from raw PM2.5 readings" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {AQI_BANDS.map(b => (
            <Card key={b.label} className="p-6">
              <div className={`w-3 h-3 rounded-full ${b.color} mb-4`} />
              <span className={`text-lg font-black ${b.text}`}>{b.label}</span>
              <p className={`text-xs font-semibold mt-1 mb-3 ${b.text} ${b.bg} px-2 py-0.5 rounded-full w-fit`}>{b.range}</p>
              <p className="text-sm text-slate-500 leading-relaxed">{b.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Sensor inputs ─────────────────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<Database size={18}/>} title="Sensor Inputs" subtitle="Four environmental features feed every model" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {SENSORS.map(s => (
            <Card key={s.label} className="p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
              <IconBox icon={s.icon} color={s.color} bg={s.bg} />
              <div>
                <p className="font-bold text-slate-800">{s.label}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ── ML Models ─────────────────────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<BrainCircuit size={18}/>} title="ML Models" subtitle="6 models — 4 classifiers and 2 regressors" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {MODELS.map(m => (
            <Card key={m.label} className="p-5 hover:shadow-md transition-shadow group">
              <div className="flex items-center justify-between mb-3">
                <m.icon size={20} className="text-slate-400 group-hover:text-sky-500 transition-colors" />
                <Pill label={m.type} color={m.pill} />
              </div>
              <p className="font-bold text-slate-800">{m.label}</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{m.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Dashboard pages ───────────────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<LayoutDashboard size={18}/>} title="Dashboard Pages" subtitle="Every page connects to a live API endpoint" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {PAGES.map(p => (
            <Card key={p.label} className="p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
              <IconBox icon={p.icon} color={p.color} bg={p.bg} />
              <div>
                <p className="font-bold text-slate-800">{p.label}</p>
                <p className="text-[11px] text-slate-400 font-mono mb-1">{p.path}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{p.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Data pipeline flow ─────────────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<Zap size={18}/>} title="Data Pipeline" subtitle="From raw ThingSpeak CSV to live inference" />
        <Card className="p-8 mt-4">
          <div className="flex flex-col gap-5">
            <Step n="1" title="Ingest" desc="50 ThingSpeak CSV files (~168 MB each) sampled to 5 000 rows per node on startup" />
            <Step n="2" title="Normalise" desc="Column mapping by file number (01–11 vs 12–50), timestamp parsing, numeric coercion" />
            <Step n="3" title="Label" desc="PM2.5 threshold rules produce AQI_Category: Good / Moderate / Poor" />
            <Step n="4" title="Train" desc="StandardScaler + 4 classifiers + 2 regressors trained in a background thread (no UI block)" />
            <Step n="5" title="Serve" desc="FastAPI exposes 8 REST endpoints; React polls /api/health every 5 s until status = ready" />
            <Step n="6" title="Predict" desc="POST /api/predict returns label + per-class probability scores in &lt;10 ms" />
          </div>
        </Card>
      </div>

      {/* ── Tech stack ────────────────────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<Layers size={18}/>} title="Tech Stack" subtitle="Every dependency and what it does" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          {STACK.map(s => (
            <Card key={s.label} className="px-5 py-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold text-slate-800 text-sm">{s.label}</p>
                <Pill label={s.pill} color={s.pill} />
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* ── API reference quick table ─────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<BookOpen size={18}/>} title="API Reference" subtitle="All 8 endpoints exposed by the FastAPI backend" />
        <Card className="mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Method</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Endpoint</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  ['GET',  '/api/health',            'Backend readiness status (starting | initializing | ready | failed)'],
                  ['GET',  '/api/overview',           'Total records, locations, date range, descriptive statistics'],
                  ['GET',  '/api/explore',            '1 000-row sample + correlation matrix for chart rendering'],
                  ['GET',  '/api/classifiers',        'All model metrics, best model name, RF feature importances'],
                  ['GET',  '/api/regression',         'Regression metrics (R², MAE, RMSE) and best model'],
                  ['GET',  '/api/per-location',       'Per-sensor-node accuracy using the best classifier'],
                  ['GET',  '/api/figures/{filename}', 'Serve pre-generated PNG figures from outputs/figures/'],
                  ['POST', '/api/predict',            'Single-sample inference — returns label + probability map'],
                ].map(([method, ep, desc]) => (
                  <tr key={ep} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-3.5">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${method === 'POST' ? 'bg-teal-50 text-teal-700' : 'bg-sky-50 text-sky-700'}`}>
                        {method}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-600">{ep}</td>
                    <td className="px-6 py-3.5 text-slate-500 text-xs">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* ── Quick-start ───────────────────────────────────────────────────── */}
      <div>
        <SectionTitle icon={<Github size={18}/>} title="Quick Start" subtitle="Exact commands to run the full stack locally" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">

          {/* Backend */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-sky-500" />
              <p className="font-bold text-slate-800 text-sm">Backend — Python / FastAPI</p>
            </div>
            <pre className="bg-slate-900 text-emerald-400 text-xs rounded-xl p-4 leading-relaxed overflow-x-auto whitespace-pre">
{`# 1. Navigate to project root
cd air_quality_iot_project

# 2. Activate virtual environment (Windows)
.venv\\Scripts\\activate

# 3. Install dependencies
pip install -r backend/requirements.txt

# 4. Start the API server
uvicorn backend.main:app --reload --port 8000

# Backend will be available at:
#   http://localhost:8000
#   http://localhost:8000/docs  (Swagger UI)

# 5. (Optional) Regenerate all figures
python backend/air_quality_analysis.py`}
            </pre>
          </Card>

          {/* Frontend */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-teal-500" />
              <p className="font-bold text-slate-800 text-sm">Frontend — React / Vite</p>
            </div>
            <pre className="bg-slate-900 text-sky-300 text-xs rounded-xl p-4 leading-relaxed overflow-x-auto whitespace-pre">
{`# 1. Open a second terminal, navigate to frontend
cd air_quality_iot_project/frontend

# 2. Install Node dependencies
npm install

# 3. Start the dev server
npm run dev

# Frontend will be available at:
#   http://localhost:5173

# Make sure backend is running first —
# the frontend polls http://localhost:8000/api`}
            </pre>
          </Card>

        </div>

        {/* one-liner note */}
        <div className="mt-4 bg-sky-50 border border-sky-100 rounded-2xl px-5 py-4 flex items-start gap-3">
          <span className="text-sky-500 mt-0.5">ℹ</span>
          <p className="text-xs text-slate-600 leading-relaxed">
            Both servers must run simultaneously. The backend trains ML models on startup (~60-90 s).
            The frontend polls <code className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-sky-600">GET /api/health</code> every 5 s and
            shows a loading screen until status is <code className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-emerald-600">ready</code>.
            The <strong>About</strong> tab is always accessible even when the backend is offline.
          </p>
        </div>
      </div>

      {/* ── Author card ───────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-pink-50 via-purple-50 to-violet-50 shadow-sm">

        {/* soft blobs */}
        <div className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 bg-pink-200/40 rounded-full blur-3xl" />
        <div className="pointer-events-none absolute -bottom-8 -left-8 w-36 h-36 bg-violet-200/30 rounded-full blur-3xl" />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">

          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-300 via-purple-300 to-violet-300 flex items-center justify-center shadow-md shadow-purple-100">
              <span className="text-3xl font-black text-white select-none">TG</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-pink-300 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
              <CheckCircle2 size={11} className="text-white" />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-widest mb-1 text-pink-400">
              Project Author
            </p>
            <h3 className="text-2xl font-black leading-tight text-purple-700">
              Tehreem Ghulam Muhammad
            </h3>
            <p className="font-semibold mt-1.5 text-sm text-pink-400">
              Student ID: 59888
            </p>

            <div className="flex flex-wrap gap-2 mt-4 justify-center sm:justify-start">
              <Pill label="IoT Systems"      color="pink"   />
              <Pill label="Machine Learning" color="purple" />
              <Pill label="Data Engineering" color="violet" />
              <Pill label="Full-Stack Dev"   color="rose"   />
            </div>
          </div>

          {/* Project badge */}
          <div className="shrink-0 hidden lg:flex flex-col items-end gap-2 text-right">
            <div className="bg-white/70 rounded-2xl px-5 py-4 shadow-sm">
              <p className="text-[10px] font-bold text-pink-300 uppercase tracking-widest">Project</p>
              <p className="font-black text-slate-700 mt-0.5">AirIoT Intelligence</p>
              <p className="text-xs text-purple-400 mt-0.5">Dashboard · v1.0.0</p>
            </div>
          </div>

        </div>
      </div>

      {/* ── Footer badge row ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 justify-center pt-2">
        {['50 Sensor Nodes','244 k+ Records','4 Classifiers','2 Regressors',
          'CORS Enabled','Responsive UI','Fast Sampling Mode','Path-Traversal Safe'].map(t => (
          <span key={t} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full">
            <CheckCircle2 size={12} className="text-emerald-500" /> {t}
          </span>
        ))}
      </div>

    </div>
  );
}

/* ── shared section title ────────────────────────────────────────────────── */
function SectionTitle({ icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 p-2 bg-sky-50 text-sky-600 rounded-xl">{icon}</div>
      <div>
        <h2 className="text-lg font-black text-slate-900">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
