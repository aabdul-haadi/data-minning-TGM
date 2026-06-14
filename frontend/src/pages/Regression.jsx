import React, { useState, useEffect } from 'react';
import { getRegression, getFigureUrl } from '../api/api';
import ChartCard from '../components/ChartCard';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import { LineChart as ChartIcon } from 'lucide-react';

export default function Regression() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getRegression()
      .then(res => setData(res.data))
      .catch(() => setError('Failed to fetch regression data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;
  if (error) return <Alert type="error" message={error} />;
  if (!data) return null;

  const best = (data.regression || []).find(m => m.Model === data.best_model) || {};

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="R² Score"
          value={best.R2 != null ? best.R2.toFixed(4) : '—'}
          icon={<ChartIcon size={20} />}
          color="text-sky-600"
          bg="bg-sky-50"
        />
        <StatCard
          title="Mean Absolute Error"
          value={best.MAE != null ? best.MAE.toFixed(2) : '—'}
          icon={<ChartIcon size={20} />}
          color="text-teal-600"
          bg="bg-teal-50"
        />
        <StatCard
          title="Root Mean Squared Error"
          value={best.RMSE != null ? best.RMSE.toFixed(2) : '—'}
          icon={<ChartIcon size={20} />}
          color="text-cyan-600"
          bg="bg-cyan-50"
        />
      </div>

      <ChartCard
        title="Predicted vs Actual PM2.5"
        subtitle={`Results using ${data.best_model}`}
        imageUrl={getFigureUrl('fig9_regression_pm25.png')}
      />

      <div className="bg-white p-6 rounded-2xl border border-slate-200 text-slate-600 text-sm leading-relaxed">
        <strong>About Regression:</strong> This model estimates PM2.5 values using PM10, Temperature, and Humidity.
        This is critical for sensor gap-filling when the PM2.5 sensor is offline but other environmental metrics are available.
      </div>
    </div>
  );
}
