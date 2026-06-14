import axios from 'axios';

const BASE_URL = 'http://localhost:8000/api';
const api = axios.create({ baseURL: BASE_URL });

export default api;

// Cache-bust token: fixed at the moment this module loads (i.e. page load / hard-refresh).
// This forces the browser to fetch fresh figures after every page reload,
// while keeping the URL stable within a single session (no infinite re-fetches).
const _FIGURE_TS = Date.now();

export const healthCheck        = ()       => api.get('/health');
export const predictAirQuality  = (data)   => api.post('/predict', data);
export const getOverview        = ()       => api.get('/overview');
export const getExplore         = ()       => api.get('/explore');
export const getClassifiers     = ()       => api.get('/classifiers');
export const getRegression      = ()       => api.get('/regression');
export const getPerLocation     = ()       => api.get('/per-location');

/**
 * Returns a URL for a static figure PNG served by the backend.
 * The ?t= query string busts the browser cache on every hard-refresh
 * so newly regenerated figures always appear immediately.
 */
export const getFigureUrl = (filename) =>
  `${BASE_URL}/figures/${filename}?t=${_FIGURE_TS}`;
