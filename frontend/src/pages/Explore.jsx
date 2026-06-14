import React from 'react';
import { getFigureUrl } from '../api/api';
import ChartCard from '../components/ChartCard';

export default function Explore() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard
          title="PM2.5 Histogram"
          subtitle="Frequency distribution of fine particulate matter"
          imageUrl={getFigureUrl('fig2_pm25_histogram.png')}
        />
        <ChartCard
          title="Correlation Heatmap"
          subtitle="Relationships between PM2.5, PM10, Temperature & Humidity"
          imageUrl={getFigureUrl('fig3_correlation_heatmap.png')}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard
          title="Temperature vs PM2.5"
          subtitle="Thermal impact on fine particulate matter"
          imageUrl={getFigureUrl('fig4_temperature_vs_pm25.png')}
        />
        <ChartCard
          title="Humidity vs PM10"
          subtitle="Impact of moisture on coarse particulate matter"
          imageUrl={getFigureUrl('fig5_humidity_vs_pm10.png')}
        />
      </div>
    </div>
  );
}
