import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

export const register = (data) =>
  api.post('/auth/register', data).then(r => r.data.data);

export const login = (data) =>
  api.post('/auth/login', data).then(r => r.data.data);

export const getMe = (token) =>
  api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.data.data);
