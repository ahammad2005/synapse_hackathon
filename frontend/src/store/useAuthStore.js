import { create } from 'zustand';
import api from '../api';

const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,

    login: async (username, password) => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.post('/auth/login', { username, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            set({ user: data.user, token: data.token, loading: false });
            return true;
        } catch (error) {
            set({ error: error.response?.data?.error || 'Login failed', loading: false });
            return false;
        }
    },

    register: async (username, password, role) => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.post('/auth/register', { username, password, role });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            set({ user: data.user, token: data.token, loading: false });
            return true;
        } catch (error) {
            set({ error: error.response?.data?.error || 'Registration failed', loading: false });
            return false;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({ user: null, token: null });
    },
}));

export default useAuthStore;
