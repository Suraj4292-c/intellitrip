import apiClient from './apiClient';

export const bookingService = {
  search: (payload) => apiClient.post('/bookings/search', payload).then((r) => r.data),
  create: (payload) => apiClient.post('/bookings', payload).then((r) => r.data),
  list: (params) => apiClient.get('/bookings', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/bookings/${id}`).then((r) => r.data),
  cancel: (id) => apiClient.post(`/bookings/${id}/cancel`).then((r) => r.data),
};

export const paymentService = {
  initiate: (payload) => apiClient.post('/payments/initiate', payload).then((r) => r.data),
  verify: (payload) => apiClient.post('/payments/verify', payload).then((r) => r.data),
  mockComplete: (payload) => apiClient.post('/payments/mock-complete', payload).then((r) => r.data),
  list: () => apiClient.get('/payments').then((r) => r.data),
};
