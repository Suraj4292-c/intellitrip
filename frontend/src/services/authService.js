import apiClient from './apiClient';

export const authService = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  sendEmailOtp: (email, purpose) => apiClient.post('/auth/send-email-otp', { email, purpose }).then((r) => r.data),
  sendMobileOtp: (mobile, purpose) => apiClient.post('/auth/send-mobile-otp', { mobile, purpose }).then((r) => r.data),
  verifyOtp: (payload) => apiClient.post('/auth/verify-otp', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
};
