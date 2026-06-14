import React, { useState, useEffect } from 'react';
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
      .catch(() => setError("Failed to fetch classifier metrics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;
  if (error) return <Alert type="error" message={error} />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-slate-800">Model Performance Comparison</h3>
          <div className="flex items-center gap-2">
             <span className="text-sm text-slate-500">Best Model:</span>
             <Badge label={data.best_model} />
          </div>
        </div>
        <DataTable 
          headers={['Model', 'Accuracy', 'Precision', 'Recall', 'F1-Score']}
          rows={data.metrics.map(m => [
            <span className="font-semibold text-slate-700">{m.Model}</span>,
            m.Accuracy.toFixed(4), m.Precision.toFixed(4), m.Recall.toFixed(4), m.F1.toFixed(4)
          ])}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard title="Accuracy Comparison" imageUrl={getFigureUrl('fig6_accuracy_comparison.png')} />
        <ChartCard title="Confusion Matrix (Best Model)" imageUrl={getFigureUrl('fig7_confusion_matrix.png')} />
      </div>
    </div>
  );
}