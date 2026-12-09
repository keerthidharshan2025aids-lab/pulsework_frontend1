import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const userService = {
  list: () => api.get('/users'),
  getOne: (id) => api.get(`/users/${id}`),
  updateRoleStatus: (id, data) => api.patch(`/users/${id}`, data),
};

export const taskService = {
  list: (params) => api.get('/tasks', { params }),
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (formData) =>
    api.post('/tasks', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
  assign: (id, assignedTo) => api.patch(`/tasks/${id}/assign`, { assignedTo }),
  uploadAttachment: (id, formData) =>
    api.post(`/tasks/${id}/attachment`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const aiService = {
  summarizeTask: (taskId) => api.post(`/ai/summarize/${taskId}`),
};

export const notificationService = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
};

export const chatService = {
  history: (userId) => api.get(`/chat/messages/${userId}`),
};

export default api;
