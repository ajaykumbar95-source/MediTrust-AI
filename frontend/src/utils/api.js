import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const aiService = {
  chat: (data) => api.post('/ai/chat', data),
};

export const reports = {
  generate: (data) => api.post('/reports/generate', data),
  getMy: () => api.get('/reports/my'),
  getShared: () => api.get('/reports/shared'),
  share: (reportId) => api.post(`/reports/${reportId}/share`),
  verifyQr: (data) => api.post('/reports/verify-qr', data),
};

export const lab = {
  createRequest: (data) => api.post('/lab/request', data),
  getRequests: () => api.get('/lab/requests'),
  submitResults: (data) => api.post('/lab/results', data),
  getResults: (patientId) => api.get(`/lab/results/${patientId}`),
};

export const prescriptions = {
  create: (data) => api.post('/prescriptions', data),
  getMy: () => api.get('/prescriptions/my'),
};

export const bloodBank = {
  getAll: () => api.get('/blood-bank/all'),
  search: (bloodGroup) => api.get(`/blood-bank/search?blood_group=${bloodGroup}`),
};

export const emergency = {
  scanQr: (data) => api.post('/emergency/scan-qr', data),
};

export const admin = {
  getUsers: () => api.get('/admin/users'),
  getAuditLogs: () => api.get('/admin/audit-logs'),
};

export const seedData = () => api.post('/seed-data');

export default api;