// store/useAuthStore.js — Zustand store for authentication state
import { create } from 'zustand';
import { authAPI } from '../api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('archive_token') || null,
  isLoading: true,
  error: null,

  // Initialize auth state from stored token
  initialize: async () => {
    const token = localStorage.getItem('archive_token');
    if (!token) {
      set({ isLoading: false, user: null, token: null });
      return;
    }
    try {
      const { user } = await authAPI.me();
      set({ user, token, isLoading: false });
    } catch {
      localStorage.removeItem('archive_token');
      set({ user: null, token: null, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ error: null });
    try {
      const { user, token } = await authAPI.login({ email, password });
      localStorage.setItem('archive_token', token);
      set({ user, token, error: null });
      return user;
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  signup: async (name, email, password) => {
    set({ error: null });
    try {
      const { user, token } = await authAPI.signup({ name, email, password });
      localStorage.setItem('archive_token', token);
      set({ user, token, error: null });
      return user;
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('archive_token');
    set({ user: null, token: null, error: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
