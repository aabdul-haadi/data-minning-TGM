import React, { useState } from 'react';
import { BrainCircuit, Wind, Thermometer, Droplets, ArrowRight } from 'lucide-react';
import { predictAirQuality } from '../api/api'; // Corrected path
import Badge from '../components/Badge';
import Button from '../components/Button';
import InputField from '../components/InputField';
import SelectField from '../components/SelectField';
import Alert from '../components/Alert';

export default function Predict() {
  const [form, setForm] = useState({ PM25: 45, PM10: 80, Temperature: 25, Humidity: 50, model_name: 'Random Forest' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictAirQuality(form);
      setResult(res.data);
    } catch (err) {
      setError("Failed to generate prediction. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl"><BrainCircuit /></div>
          <div>
            <h2 className="text-2xl font-bold">AQI Predictor</h2>
            <p className="text-slate-500">Run real-time inference using trained models</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <InputField label="PM2.5" icon={<Wind size={16}/>} value={form.PM25} onChange={(v) => setForm({...form, PM25: v})} />
          <InputField label="PM10" icon={<Wind size={16}/>} value={form.PM10} onChange={(v) => setForm({...form, PM10: v})} />
          <InputField label="Temperature" icon={<Thermometer size={16}/>} value={form.Temperature} onChange={(v) => setForm({...form, Temperature: v})} />
          <InputField label="Humidity" icon={<Droplets size={16}/>} value={form.Humidity} onChange={(v) => setForm({...form, Humidity: v})} />
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <SelectField 
              label="Classifier Model" 
              options={['Random Forest', 'Logistic Regression', 'Decision Tree', 'KNN']} // Match backend model names
              value={form.model_name} 
              onChange={(v) => setForm({...form, model_name: v})}
            />
          </div>
          <Button onClick={handlePredict} isLoading={loading} className="w-full md:w-auto h-12 px-8">
            Classify Now <ArrowRight size={18} className="ml-2" />
          </Button>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      {result && (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-sky-100 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Inference Result</span>
              <h3 className="text-4xl font-black text-slate-900 mt-2 flex items-center gap-4">
                Air Quality: <Badge label={result.prediction} className="text-2xl px-6 py-2" />
              </h3>
              <p className="text-slate-500 mt-4 max-w-md">
                {result.prediction === 'Good' && "Current PM2.5 levels are within safe limits (≤ 50 µg/m³). No precautions needed."}
                {result.prediction === 'Moderate' && "Air quality is acceptable; however, there may be a risk for some people (51-100 µg/m³)."}
                {result.prediction === 'Poor' && "Health alert: everyone may begin to experience health effects (> 100 µg/m³)."}
              </p>
            </div>
            
            {result.probabilities && (
              <div className="w-full md:w-64 space-y-3 bg-slate-50 p-6 rounded-2xl">
                <p className="text-xs font-bold text-slate-400 uppercase">Confidence Score</p>
                {Object.entries(result.probabilities).map(([cat, prob]) => (
                  <div key={cat}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{cat}</span>
                      <span className="text-slate-500">{(prob * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-sky-500 h-full transition-all duration-1000" style={{ width: `${prob * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}