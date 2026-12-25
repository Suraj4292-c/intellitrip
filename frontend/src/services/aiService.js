import apiClient from './apiClient';

export const aiService = {
  plan: (payload) => apiClient.post('/ai/plan', payload).then((r) => r.data),
  replan: (payload) => apiClient.post('/ai/replan', payload).then((r) => r.data),
};
