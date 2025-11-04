import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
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
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  getAllUsers: () => api.get('/auth/users'),
  updateUser: (id, userData) => api.put(`/auth/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/auth/users/${id}`)
};

// Maintenance API
export const maintenanceAPI = {
  // Memberships
  addMembership: (data) => api.post('/maintenance/membership', data),
  updateMembership: (membershipNumber, data) => api.put(`/maintenance/membership/${membershipNumber}`, data),
  getMemberships: () => api.get('/maintenance/memberships'),
  getMembershipByNumber: (membershipNumber) => api.get(`/maintenance/membership/${membershipNumber}`),
  
  // Books
  addBook: (data) => api.post('/maintenance/book', data),
  updateBook: (serialNumber, data) => api.put(`/maintenance/book/${serialNumber}`, data),
  getBooks: () => api.get('/maintenance/books'),
  getBookBySerial: (serialNumber) => api.get(`/maintenance/book/${serialNumber}`),
  
  // Movies
  addMovie: (data) => api.post('/maintenance/movie', data),
  updateMovie: (serialNumber, data) => api.put(`/maintenance/movie/${serialNumber}`, data),
  getMovies: () => api.get('/maintenance/movies'),
  getMovieBySerial: (serialNumber) => api.get(`/maintenance/movie/${serialNumber}`)
};

// Reports API
export const reportsAPI = {
  getActiveIssues: () => api.get('/reports/active-issues'),
  getMasterMemberships: () => api.get('/reports/master-memberships'),
  getMasterMovies: () => api.get('/reports/master-movies'),
  getMasterBooks: () => api.get('/reports/master-books'),
  getOverdueReturns: () => api.get('/reports/overdue-returns'),
  getPendingIssues: () => api.get('/reports/pending-issues')
};

// Transactions API
export const transactionsAPI = {
  checkAvailability: (data) => api.post('/transactions/check-availability', data),
  issueBook: (data) => api.post('/transactions/issue', data),
  returnBook: (data) => api.post('/transactions/return', data),
  payFine: (data) => api.post('/transactions/pay-fine', data),
  getIssuesByMembership: (membershipNumber) => api.get(`/transactions/issues/${membershipNumber}`)
};

export default api;

