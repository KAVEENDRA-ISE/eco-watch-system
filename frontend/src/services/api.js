import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api';

export const api = {
    checkHealth: () => axios.get(`${API_BASE_URL}/health`),
    getStats: () => axios.get(`${API_BASE_URL}/stats`),
    getHistory: () => axios.get(`${API_BASE_URL}/history`),
    predict: (data) => axios.post(`${API_BASE_URL}/predict`, data),
    
    // NEW: Phase 6 Satellite Sync (Defaults to Bengaluru coordinates)
    getSatelliteData: (lat = 12.9306, lon = 77.6710) => axios.get(`${API_BASE_URL}/satellite?lat=${lat}&lon=${lon}`)
};