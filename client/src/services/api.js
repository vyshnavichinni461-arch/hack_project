import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smarthire_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for auth failure auto-redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('smarthire_token');
      localStorage.removeItem('smarthire_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me')
};

// Jobs Endpoints
export const jobsAPI = {
  getJobs: () => api.get('/jobs'),
  getJobById: (id) => api.get(`/jobs/${id}`),
  createJob: (data) => api.post('/jobs', data),
  deleteJob: (id) => api.delete(`/jobs/${id}`)
};

// Candidates Endpoints
export const candidatesAPI = {
  getCandidates: (jobId) => api.get(`/candidates${jobId ? `?job_id=${jobId}` : ''}`),
  getCandidateById: (id) => api.get(`/candidates/${id}`),
  uploadCandidate: (formData) => api.post('/candidates/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteCandidate: (id) => api.delete(`/candidates/${id}`)
};

// AI Features Endpoints
export const aiAPI = {
  compareCandidates: (jobId, candidateIds) => api.post('/ai/compare', { job_id: jobId, candidate_ids: candidateIds }),
  reanalyzeCandidate: (id) => api.post(`/ai/reanalyze/${id}`)
};

export default api;
