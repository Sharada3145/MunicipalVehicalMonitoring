import { create } from 'zustand';
import api from '../services/api';

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('fleet-user') || 'null'),
  token: localStorage.getItem('fleet-token') || null,
  isAuthenticated: !!localStorage.getItem('fleet-token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('fleet-token', data.token);
      localStorage.setItem('fleet-refresh-token', data.refreshToken);
      localStorage.setItem('fleet-user', JSON.stringify(data));
      set({ user: data, token: data.token, isAuthenticated: true, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  register: async (username, email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', { username, email, password, role: 'admin' });
      localStorage.setItem('fleet-token', data.token);
      localStorage.setItem('fleet-refresh-token', data.refreshToken);
      localStorage.setItem('fleet-user', JSON.stringify(data));
      set({ user: data, token: data.token, isAuthenticated: true, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  logout: () => {
    localStorage.removeItem('fleet-token');
    localStorage.removeItem('fleet-refresh-token');
    localStorage.removeItem('fleet-user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  clearError: () => set({ error: null })
}));

export default useAuthStore;
