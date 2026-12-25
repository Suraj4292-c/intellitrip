import apiClient from './apiClient';

export const userService = {
  getProfile: () => apiClient.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/users/profile', payload).then((r) => r.data),
  updatePreferences: (payload) => apiClient.put('/users/preferences', payload).then((r) => r.data),
};

export const adminService = {
  analytics: () => apiClient.get('/admin/analytics').then((r) => r.data),
  listUsers: (params) => apiClient.get('/admin/users', { params }).then((r) => r.data),
  updateUserStatus: (id, payload) => apiClient.patch(`/admin/users/${id}`, payload).then((r) => r.data),
  listTrips: (params) => apiClient.get('/admin/trips', { params }).then((r) => r.data),
  listBookings: (params) => apiClient.get('/admin/bookings', { params }).then((r) => r.data),
  updateBookingStatus: (id, status) => apiClient.patch(`/admin/bookings/${id}/status`, { status }).then((r) => r.data),
  upsertDestination: (payload) => apiClient.post('/admin/destinations', payload).then((r) => r.data),
  deleteDestination: (id) => apiClient.delete(`/admin/destinations/${id}`).then((r) => r.data),
  upsertPlace: (payload) => apiClient.post('/admin/places', payload).then((r) => r.data),
  deletePlace: (id) => apiClient.delete(`/admin/places/${id}`).then((r) => r.data),
};
