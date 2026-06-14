import React, { useEffect, useState } from 'react';
import { getClassifiers, getFigureUrl } from '../api/api';
import ChartCard from '../components/ChartCard';
import DataTable from '../components/DataTable';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import Badge from '../components/Badge';

export default function Classifiers() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getClassifiers()
      .then(res => setData(res.data))
      .catch(() => setError('Failed to fetch classifier metrics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;
  if (error) return <Alert type="error" message={error} />;
  if (!data) return null;

  const metrics = data.metrics || [];
  const importances = data.importances || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Model Metrics Table */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-slate-800">Model Performance Comparison</h3>
          {data.best_model && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Best Model:</span>
              <Badge label={data.best_model} />
            </div>
          )}
        </div>
        <DataTable
          headers={['Model', 'Accuracy', 'Precision', 'Recall', 'F1-Score']}
          rows={metrics.map(m => [
            <span key={m.Model} className="font-semibold text-slate-700">{m.Model}</span>,
            m.Accuracy != null ? (m.Accuracy * 100).toFixed(2) + '%' : '—',
            m.Precision != null ? m.Precision.toFixed(4) : '—',
            m.Recall != null ? m.Recall.toFixed(4) : '—',
            m.F1 != null ? m.F1.toFixed(4) : '—',
          ])}
        />
      </div>

      {/* Feature Importances (Random Forest) */}
      {importances.length > 0 && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Feature Importances (Random Forest)</h3>
          <DataTable
            headers={['Feature', 'Importance']}
            rows={importances.map(row => [
              <span key={row.Feature} className="font-semibold text-slate-700">{row.Feature}</span>,
              row.Importance != null ? (row.Importance * 100).toFixed(2) + '%' : '—',
            ])}
          />
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard
          title="Accuracy Comparison"
          subtitle="All classifiers side by side"
          imageUrl={getFigureUrl('fig6_accuracy_comparison.png')}
        />
        <ChartCard
          title="Confusion Matrix (Best Model)"
          subtitle={`Predictions for ${data.best_model || 'best model'}`}
          imageUrl={getFigureUrl('fig7_confusion_matrix.png')}
        />
      </div>
    </div>
  );
}
