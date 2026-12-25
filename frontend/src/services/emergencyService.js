import apiClient from './apiClient';

export const emergencyService = {
  listContacts: (tripId) => apiClient.get('/emergency/contacts', { params: { tripId } }).then((r) => r.data),
  createContact: (payload) => apiClient.post('/emergency/contacts', payload).then((r) => r.data),
  removeContact: (id) => apiClient.delete(`/emergency/contacts/${id}`).then((r) => r.data),
  nearby: (lat, lng) => apiClient.get('/emergency/nearby', { params: { lat, lng } }).then((r) => r.data),
};
