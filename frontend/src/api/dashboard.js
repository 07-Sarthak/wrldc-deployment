import api from './axios';

export const dashboardAPI = {
    // Get role-based stats
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    // Super Admin stats
    getSuperAdminStats: async () => {
        const response = await api.get('/dashboard/super-admin/stats');
        return response.data;
    },

    // Department Admin stats
    getDeptAdminStats: async () => {
        const response = await api.get('/dashboard/dept-admin/stats');
        return response.data;
    },

    // Employee stats
    getEmployeeStats: async () => {
        const response = await api.get('/dashboard/employee/stats');
        return response.data;
    },
};
