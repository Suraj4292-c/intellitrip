import apiClient from './apiClient';

export const tripService = {
  list: (params) => apiClient.get('/trips', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/trips/${id}`).then((r) => r.data),
  create: (payload) => apiClient.post('/trips', payload).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/trips/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/trips/${id}`).then((r) => r.data),
  addMember: (id, payload) => apiClient.post(`/trips/${id}/members`, payload).then((r) => r.data),
  addPlace: (id, payload) => apiClient.post(`/trips/${id}/places`, payload).then((r) => r.data),
  exportPdfUrl: (id) => `${apiClient.defaults.baseURL}/trips/${id}/export/pdf`,
};
