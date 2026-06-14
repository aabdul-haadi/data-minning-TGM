import React from 'react';
import { SensorReadings } from '../types';

interface Props {
  inputs: SensorReadings;
  setInputs: React.Dispatch<React.SetStateAction<SensorReadings>>;
  onPredict: () => void;
  loading: boolean;
}

export const PredictionCard: React.FC<Props> = ({ inputs, setInputs, onPredict, loading }) => {
  const handleChange = (key: keyof SensorReadings, value: string) => {
    setInputs({ ...inputs, [key]: parseFloat(value) || 0 });
  };

  return (
    <div style={{ background: '#f8f9fa', padding: '24px', borderRadius: '12px', border: '1px solid #dee2e6' }}>
      <h3 style={{ marginTop: 0 }}>Input Sensor Data</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {(Object.keys(inputs) as Array<keyof SensorReadings>).map((key) => (
          <div key={key}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>{key}</label>
            <input
              type="number"
              value={inputs[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box'
              }}
            />
          </div>
        ))}
      </div>
      <button
        onClick={onPredict}
        disabled={loading}
        style={{
          marginTop: '24px',
          width: '100%',
          padding: '12px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Analyzing...' : 'Run ML Classification'}
      </button>
    </div>
  );
};
