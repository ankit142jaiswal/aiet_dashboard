import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-redirect on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Admissions ───────────────────────────────────────────────
export const getAdmissions = (params) => api.get('/admissions', { params });
export const getAdmission = (id) => api.get(`/admissions/${id}`);
export const createAdmission = (data) => api.post('/admissions', data);
export const verifyAdmission = (id) => api.patch(`/admissions/${id}/verify`);
export const cancelAdmission = (id) => api.patch(`/admissions/${id}/cancel`);

// ─── Leads ────────────────────────────────────────────────────
export const getLeads = (params) => api.get('/leads', { params });
export const getLead = (id) => api.get(`/leads/${id}`);
export const createLead = (data) => api.post('/leads', data);
export const updateLead = (id, data) => api.put(`/leads/${id}`, data);
export const deleteLead = (id) => api.delete(`/leads/${id}`);

// ─── Courses ──────────────────────────────────────────────────
export const getCourses = (params) => api.get('/courses', { params });

// ─── Students ─────────────────────────────────────────────────
export const getStudents = (params) => api.get('/students', { params });
export const getStudent = (id) => api.get(`/students/${id}`);
export const createStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);
export const getStudentDashboard = () => api.get('/students/dashboard');

// ─── Users ────────────────────────────────────────────────────
export const getUsers = (params) => api.get('/users', { params });
export const getTeam = (foId) => api.get(`/users/team/${foId}`);

// ─── Reports ──────────────────────────────────────────────────
export const getDashboard = () => api.get('/reports/dashboard');
export const getProReport = (proId, month) =>
  api.get(`/reports/pro/${proId}`, { params: { month } });
export const getFieldOfficerReport = (foId, month) =>
  api.get(`/reports/field-officer/${foId}`, { params: { month } });
export const getExecutiveReport = (month) =>
  api.get('/reports/executive', { params: { month } });

export default api;
