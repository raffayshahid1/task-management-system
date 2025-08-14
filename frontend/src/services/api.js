import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5050/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log('📤 Axios Request:', config.method?.toUpperCase(), config.url);
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Adding auth token to request');
    }
    return config;
  },
  (error) => {
    console.error('❌ Axios Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('📥 Axios Response:', response.status, response.config.url);
    console.log('📥 Response data:', response.data);
    return response;
  },
  (error) => {
    console.error('❌ Axios Response Error:', error.response?.status, error.response?.config?.url);
    console.error('❌ Error details:', error.response?.data);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => {
    console.log('📤 API: Sending register request to:', '/auth/register');
    return api.post('/auth/register', userData);
  },
  login: (credentials) => {
    console.log('📤 API: Sending login request to:', '/auth/login');
    console.log('📤 API: Login credentials:', credentials);
    return api.post('/auth/login', credentials);
  },
  getProfile: () => api.get('/auth/profile'),
};

// Tasks API
export const tasksAPI = {
  getAll: (params = {}) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (taskData) => api.post('/tasks', taskData),
  update: (id, taskData) => api.put(`/tasks/${id}`, taskData),
  delete: (id) => api.delete(`/tasks/${id}`),
  getStats: () => api.get('/tasks/stats'),
  share: (id, sharedWith) => api.put(`/tasks/${id}/share`, { sharedWith }),
  getShared: () => api.get('/tasks/shared'),
};

// Notifications API
export const notificationsAPI = {
  list: (params = {}) => api.get('/notifications', { params }),
};

// Users API
export const usersAPI = {
  search: (q) => api.get('/users/search', { params: { q } }),
};

export const attachmentsAPI = {
  upload: (taskId, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/tasks/${taskId}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  remove: (taskId, attachmentId) => api.delete(`/tasks/${taskId}/attachments/${attachmentId}`),
};

export default api; 