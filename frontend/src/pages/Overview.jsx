import React, { useEffect, useState } from 'react';
import { Activity, MapPin, Wind, Thermometer } from 'lucide-react';
import { getOverview, getFigureUrl } from '../api/api';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';
import ChartCard from '../components/ChartCard';

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getOverview()
      .then(res => setData(res.data))
      .catch(() => setError('Failed to fetch overview data. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;
  if (error) return <Alert type="error" message={error} />;
  if (!data) return null;

  const stats = data.stats || {};
  const dateRange = data.date_range || ['—', '—'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Records"
          value={(data.total_records || 0).toLocaleString()}
          icon={<Activity size={20} />}
          color="text-sky-600"
          bg="bg-sky-50"
        />
        <StatCard
          title="Sensor Locations"
          value={data.locations}
          icon={<MapPin size={20} />}
          color="text-teal-600"
          bg="bg-teal-50"
        />
        <StatCard
          title="Avg PM2.5"
          value={`${stats.PM25?.mean?.toFixed(1) ?? 0} µg/m³`}
          icon={<Wind size={20} />}
          color="text-emerald-600"
          bg="bg-emerald-50"
        />
        <StatCard
          title="Avg Temperature"
          value={`${stats.Temperature?.mean?.toFixed(1) ?? 0} °C`}
          icon={<Thermometer size={20} />}
          color="text-orange-600"
          bg="bg-orange-50"
        />
      </div>

      {/* Date Range Banner */}
      <div className="bg-white px-8 py-4 rounded-2xl border border-slate-200 text-sm text-slate-500 flex items-center gap-2">
        <span className="font-semibold text-slate-700">Date Range:</span>
        <span>{dateRange[0]}</span>
        <span className="text-slate-300">→</span>
        <span>{dateRange[1]}</span>
      </div>

      {/* Chart + Stats Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard
          title="Air Quality Distribution"
          subtitle="Overall distribution across all sensor nodes"
          imageUrl={getFigureUrl('fig1_air_quality_distribution.png')}
        />

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Descriptive Statistics</h3>
          <DataTable
            headers={['Metric', 'Mean', 'Std Dev', 'Min', 'Max']}
            rows={[
              { label: 'PM2.5', key: 'PM25' },
              { label: 'PM10', key: 'PM10' },
              { label: 'Temperature', key: 'Temperature' },
              { label: 'Humidity', key: 'Humidity' },
            ].map(({ label, key }) => {
              const s = stats[key] || {};
              return [
                <span key={label} className="font-semibold text-slate-700">{label}</span>,
                s.mean?.toFixed(2) ?? '—',
                s.std?.toFixed(2) ?? '—',
                s.min?.toFixed(2) ?? '—',
                s.max?.toFixed(2) ?? '—',
              ];
            })}
          />
        </div>
      </div>
    </div>
  );
}
