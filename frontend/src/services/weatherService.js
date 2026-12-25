import apiClient from './apiClient';

export const weatherService = {
  current: (lat, lng) => apiClient.get('/weather/current', { params: { lat, lng } }).then((r) => r.data),
  forecast: (lat, lng, days = 5) => apiClient.get('/weather/forecast', { params: { lat, lng, days } }).then((r) => r.data),
  byDestination: (slug) => apiClient.get(`/weather/destination/${slug}`).then((r) => r.data),
};
