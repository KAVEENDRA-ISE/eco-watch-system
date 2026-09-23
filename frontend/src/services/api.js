import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api';

export const api = {

    // ==========================================
    // SYSTEM
    // ==========================================
    checkHealth: () =>
        axios.get(`${API_BASE_URL}/health`),

    // ==========================================
    // DASHBOARD
    // ==========================================
    getStats: () =>
        axios.get(`${API_BASE_URL}/stats`),

    getHistory: () =>
        axios.get(`${API_BASE_URL}/history`),

    // ==========================================
    // ML PREDICTION
    // ==========================================
    predict: (data) =>
        axios.post(`${API_BASE_URL}/predict`, data),

    // ==========================================
    // PHASE 6 - SATELLITE SYNC
    // ==========================================
    getSatelliteData: (
        lat = 12.9306,
        lon = 77.6710
    ) =>
        axios.get(
            `${API_BASE_URL}/satellite?lat=${lat}&lon=${lon}`
        ),

    // ==========================================
    // IOT - LATEST TELEMETRY
    // ==========================================
    getLatestIoTTelemetry: () =>
        axios.get(
            `${API_BASE_URL}/iot/telemetry/latest`
        ),

    // ==========================================
    // IOT - TELEMETRY HISTORY
    // ==========================================
    getIoTTelemetryHistory: () =>
        axios.get(
            `${API_BASE_URL}/iot/telemetry`
        )
};