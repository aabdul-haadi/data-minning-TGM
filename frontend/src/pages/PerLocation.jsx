import React, { useEffect, useState } from 'react';
import { getPerLocation, getFigureUrl } from '../api/api';
import DataTable from '../components/DataTable';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import ChartCard from '../components/ChartCard';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import { MapPin } from 'lucide-react';

export default function PerLocation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPerLocation()
      .then(res => setData(res.data))
      .catch(() => setError('Failed to fetch per-location data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;
  if (error) return <Alert type="error" message={error} />;
  if (!data || !data.data || data.data.length === 0) {
    return <EmptyState message="No per-location data available." icon={MapPin} />;
  }

  const sortedData = [...data.data].sort((a, b) => b.Accuracy - a.Accuracy);
  const bestNode = sortedData[0];
  const weakestNode = sortedData[sortedData.length - 1];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Best / Weakest node cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {bestNode && (
          <StatCard
            title="Best Performing Node"
            value={`Node ${bestNode.location} — ${(bestNode.Accuracy * 100).toFixed(1)}%`}
            icon={<MapPin size={20} />}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />
        )}
        {weakestNode && weakestNode.location !== bestNode?.location && (
          <StatCard
            title="Weakest Performing Node"
            value={`Node ${weakestNode.location} — ${(weakestNode.Accuracy * 100).toFixed(1)}%`}
            icon={<MapPin size={20} />}
            color="text-rose-600"
            bg="bg-rose-50"
          />
        )}
      </div>

      {/* Chart */}
      <ChartCard
        title="Per-Location Accuracy"
        subtitle="Accuracy of the best classifier broken down by sensor node"
        imageUrl={getFigureUrl('fig8_per_location_accuracy.png')}
      />

      {/* Table */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Accuracy Breakdown by Sensor Node</h3>
        <DataTable
          headers={['Location', 'Accuracy']}
          rows={sortedData.map(row => [
            <span key={row.location} className="font-semibold text-slate-700">Node {row.location}</span>,
            `${(row.Accuracy * 100).toFixed(2)}%`,
          ])}
        />
      </div>
    </div>
  );
}
