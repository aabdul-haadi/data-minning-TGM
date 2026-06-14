import React, { useState, useEffect } from 'react';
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
      .catch(() => setError("Failed to fetch overview data. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;
  if (error) return <Alert type="error" message={error} />;

  const stats = data.stats || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Records" value={data.total_records.toLocaleString()} icon={<Activity size={20}/>} color="text-sky-600" bg="bg-sky-50" />
        <StatCard title="Locations" value={data.locations} icon={<MapPin size={20}/>} color="text-teal-600" bg="bg-teal-50" />
        <StatCard title="Avg PM2.5" value={`${stats.PM25?.mean?.toFixed(1) || 0} µg/m³`} icon={<Wind size={20}/>} color="text-emerald-600" bg="bg-emerald-50" />
        <StatCard title="Avg Temp" value={`${stats.Temperature?.mean?.toFixed(1) || 0} °C`} icon={<Thermometer size={20}/>} color="text-orange-600" bg="bg-orange-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard title="Air Quality Distribution" subtitle="Overall distribution across all sensor nodes" imageUrl={getFigureUrl('fig1_air_quality_distribution.png')} />
        
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Descriptive Statistics</h3>
          <DataTable 
            headers={['Metric', 'Mean', 'Std', 'Min', 'Max']}
            rows={[
              { label: 'PM2.5', ...stats.PM25 },
              { label: 'PM10', ...stats.PM10 },
              { label: 'Temperature', ...stats.Temperature },
              { label: 'Humidity', ...stats.Humidity }
            ].map(row => [
              <span className="font-semibold text-slate-700">{row.label}</span>,
              row.mean?.toFixed(2),
              row.std?.toFixed(2),
              row.min?.toFixed(2),
              row.max?.toFixed(2)
            ])}
          />
        </div>
      </div>
    </div>
  );
}