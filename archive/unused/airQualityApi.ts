import axios from 'axios';
import { PredictionRequest, APIMetrics } from '../types';

const apiClient = axios.create({
  baseURL: "http://localhost:8000/api",
});

export const getMetrics = () => 
  apiClient.get<APIMetrics>('/metrics');

export const predictAirQuality = (data: PredictionRequest) => 
  apiClient.post<{prediction: string}>('/predict', data);
