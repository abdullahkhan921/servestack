import axios from 'axios';

const rawBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
)
  .trim()
  .replace(/\/+$/, '');

export const API_BASE_URL =
  rawBaseUrl === '/api' || rawBaseUrl.endsWith('/api')
    ? rawBaseUrl
    : `${rawBaseUrl}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('servestack_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
