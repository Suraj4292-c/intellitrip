import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'intellitrip_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const normalized = {
      status: error.response?.status || 0,
      message:
        error.response?.data?.message ||
        (error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : null) ||
        (!error.response ? 'Cannot reach the IntelliTrip server. Is the backend running?' : 'Something went wrong.'),
      details: error.response?.data?.details,
    };
    if (normalized.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
    }
    return Promise.reject(normalized);
  }
);

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export default apiClient;
