import apiClient from './apiClient';

export const destinationService = {
  list: (params) => apiClient.get('/destinations', { params }).then((r) => r.data),
  getBySlug: (slug) => apiClient.get(`/destinations/${slug}`).then((r) => r.data),
  categories: () => apiClient.get('/destinations/categories').then((r) => r.data),
};

export const placeService = {
  list: (params) => apiClient.get('/places', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/places/${id}`).then((r) => r.data),
  save: (placeId) => apiClient.post('/places/save', { placeId }).then((r) => r.data),
  unsave: (placeId) => apiClient.delete(`/places/save/${placeId}`).then((r) => r.data),
  listSaved: () => apiClient.get('/places/saved').then((r) => r.data),
};
