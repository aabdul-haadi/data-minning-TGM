export interface SensorReadings {
  PM25: number;
  PM10: number;
  Temperature: number;
  Humidity: number;
}

export interface PredictionRequest extends SensorReadings {
  model_name: string;
}

export interface ClassificationMetric {
  Model: string;
  Accuracy: number;
  "F1-Score": number;
}

export interface APIMetrics {
  classification: ClassificationMetric[];
  regression: any[];
  best_classifier: string;
}
