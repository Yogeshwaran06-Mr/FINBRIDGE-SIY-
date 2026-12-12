import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token =
    localStorage.getItem('finbridge_token') ||
    sessionStorage.getItem('finbridge_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Planned REST API wrappers matching docs/api-documentation.md.
 * Because the Express backend (/server) is not yet implemented on Day 2,
 * these functions indicate connection readiness and allow graceful UI fallback
 * to isolated demonstration data without claiming real backend persistence.
 */
export const authAPI = {
  login: (payload) => apiClient.post('/api/auth/login', payload),
  register: (payload) => apiClient.post('/api/auth/register', payload),
};

export const businessAPI = {
  list: () => apiClient.get('/api/business'),
  create: (payload) => apiClient.post('/api/business', payload),
};

export const transactionsAPI = {
  list: (params) => apiClient.get('/api/transactions', { params }),
  uploadCsv: (formData) =>
    apiClient.post('/api/transactions/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const analyticsAPI = {
  summary: (businessId) =>
    apiClient.get('/api/analytics/summary', { params: { businessId } }),
  health: (businessId) =>
    apiClient.get('/api/analytics/health', { params: { businessId } }),
  forecast: (businessId) =>
    apiClient.get('/api/analytics/forecast', { params: { businessId } }),
  alerts: (businessId) =>
    apiClient.get('/api/analytics/alerts', { params: { businessId } }),
  simulate: (payload) => apiClient.post('/api/analytics/simulate', payload),
};

export const BACKEND_STATUS = {
  baseUrl: API_BASE_URL,
  isBackendImplemented: true,
  note: 'Configured for live Express Financial Intelligence APIs with graceful local sample CSV fallback when offline.',
};

export default apiClient;
