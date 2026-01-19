import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor: auto-logout on 401
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const API = {
  auth: {
    login: credentials => api.post('/users/login', credentials),
    register: userData => api.post('/users/register', userData),
    forgotPassword: email => api.post('/auth/forgot-password', { email }),
    resetPassword: (token, password) => api.post('/auth/reset-password', { token, password })
  },

  users: {
    getProfile: () => api.get('/users/me'),
    updateProfile: data => api.put('/users/me', data),
    changePassword: data => api.post('/users/change-password', data)
  },

  events: {
    getAll: params => api.get('/events', { params }),
    getById: id => api.get(`/events/${id}`),
    create: data => api.post('/events', data),
    update: (id, data) => api.put(`/events/${id}`, data),
    delete: id => api.delete(`/events/${id}`)
  },

  bookings: {
    create: data => api.post('/bookings', data),
    getAll: () => api.get('/bookings/my-bookings'),
    getById: id => api.get(`/bookings/${id}`),
    cancel: id => api.put(`/bookings/${id}/cancel`),
    processPayment: (bookingId, paymentData) => api.post(`/bookings/${bookingId}/payment`, paymentData),

    // ✅ NEW: Organizer - Get confirmed bookings for an event
    getByEvent: (eventId) => api.get(`/bookings/event/${eventId}/bookings`)
  },

  // Optional: direct access to axios methods
  get: api.get,
  post: api.post,
  put: api.put,
  delete: api.delete
};

export default API;
