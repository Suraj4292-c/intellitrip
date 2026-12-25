import apiClient from './apiClient';

export const expenseService = {
  create: (payload) => apiClient.post('/expenses', payload).then((r) => r.data),
  listForTrip: (tripId) => apiClient.get(`/expenses/trip/${tripId}`).then((r) => r.data),
  summary: (tripId) => apiClient.get(`/expenses/trip/${tripId}/summary`).then((r) => r.data),
  settleSplit: (splitId, isSettled) => apiClient.patch(`/expenses/splits/${splitId}`, { isSettled }).then((r) => r.data),
  remove: (id) => apiClient.delete(`/expenses/${id}`).then((r) => r.data),
};
