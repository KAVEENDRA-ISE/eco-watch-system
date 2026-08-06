import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const api = {
    checkHealth: () => axios.get(`${API_BASE_URL}/health`),
    getStats: () => axios.get(`${API_BASE_URL}/stats`),
    getHistory: () => axios.get(`${API_BASE_URL}/history`),
    predict: (data) => axios.post(`${API_BASE_URL}/predict`, data)
};