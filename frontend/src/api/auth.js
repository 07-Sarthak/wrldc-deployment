import api from './axios';

export const authAPI = {
    // Login
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },

    // Logout
    logout: async () => {
        const response = await api.post('/auth/logout');
        return response.data;
    },

    // Get current session
    getSession: async () => {
        const response = await api.get('/auth/session');
        return response.data;
    },
};
