import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Auto-attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 → clear token, redirect to login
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

export const getNotes      = (q = '')  => api.get('/notes', { params: q ? { q } : {} }).then(r => r.data.data);
export const getNote       = (id)      => api.get(`/notes/${id}`).then(r => r.data.data);
export const createNote    = (data)    => api.post('/notes', data).then(r => r.data.data);
export const updateNote    = (id, data)=> api.put(`/notes/${id}`, data).then(r => r.data.data);
export const deleteNote    = (id)      => api.delete(`/notes/${id}`);
export const getVersions   = (id)      => api.get(`/notes/${id}/versions`).then(r => r.data.data);
export const restoreVersion= (noteId, versionId) =>
  api.post(`/notes/${noteId}/versions/${versionId}/restore`).then(r => r.data.data);
