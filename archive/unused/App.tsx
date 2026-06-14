import React, { useState, useEffect } from 'react';
import { getMetrics, predictAirQuality } from './api/airQualityApi';
import { SensorReadings, APIMetrics } from './types';
import { PredictionCard } from './components/PredictionCard';

const App: React.FC = () => {
  const [metrics, setMetrics] = useState<APIMetrics | null>(null);
  const [inputs, setInputs] = useState<SensorReadings>({
    PM25: 60, PM10: 120, Temperature: 30, Humidity: 50
  });
  const [result, setResult] = useState<{ prediction: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMetrics()
      .then(res => setMetrics(res.data))
      .catch(err => console.error("Failed to load metrics", err));
  }, []);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await predictAirQuality({
        ...inputs,
        model_name: metrics?.best_classifier || "Random Forest"
      });
      setResult(res.data);
    } catch (err) {
      alert("Error contacting the ML backend");
    } finally {
      setLoading(false);
    }
  };

  const getResultStyle = (category: string) => {
    const colors: Record<string, string> = { 
      Good: '#2ecc71', Moderate: '#f1c40f', Poor: '#e74c3c' 
    };
    return {
      backgroundColor: colors[category] || '#34495e',
      color: 'white',
      padding: '20px',
      borderRadius: '8px',
      marginTop: '20px',
      textAlign: 'center' as const
    };
  };

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1>🌫️ Air Quality IoT Monitor</h1>
        <p style={{ color: '#666' }}>Powered by FastAPI & Random Forest Classification</p>
      </header>

      <main style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        <section>
          <PredictionCard 
            inputs={inputs} 
            setInputs={setInputs} 
            onPredict={handlePredict} 
            loading={loading} 
          />
          
          {result && (
            <div style={getResultStyle(result.prediction)}>
              <small>CLASSIFICATION RESULT</small>
              <h2 style={{ margin: '5px 0' }}>{result.prediction}</h2>
            </div>
          )}
        </section>

        <section>
          <div style={{ padding: '20px', border: '1px solid #eee', borderRadius: '12px' }}>
            <h3>Model Performance</h3>
            <p>Best Model: <strong>{metrics?.best_classifier || 'Loading...'}</strong></p>
            {/* Table or charts would go here */}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
