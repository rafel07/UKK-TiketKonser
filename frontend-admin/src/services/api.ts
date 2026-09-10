import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor: otomatis sertakan JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tixy_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor: tangani 401 dan clear auth jika perlu
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Sesi kadaluarsa
      console.warn('Session expired or unauthorized');
    }
    return Promise.reject(error);
  }
);

export default api;
