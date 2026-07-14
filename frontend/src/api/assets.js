import api from './axios';

export const assetsAPI = {
    // ========================
    // ASSETS
    // ========================

    // Get all assets with filters
    getAssets: async (params = {}) => {
        const response = await api.get('/assets', { params });
        return response.data;
    },

    // Get single asset
    getAsset: async (id) => {
        const response = await api.get(`/assets/${id}`);
        return response.data;
    },

    // Create asset
    createAsset: async (data) => {
        const response = await api.post('/assets', data);
        return response.data;
    },

    // Update asset
    updateAsset: async (id, data) => {
        const response = await api.put(`/assets/${id}`, data);
        return response.data;
    },

    // Delete asset
    deleteAsset: async (id) => {
        const response = await api.delete(`/assets/${id}`);
        return response.data;
    },

    // Assign asset
    assignAsset: async (id, data) => {
        const response = await api.post(`/assets/${id}/assign`, data);
        return response.data;
    },

    // Return asset
    returnAsset: async (id, data = {}) => {
        const response = await api.post(`/assets/${id}/return`, data);
        return response.data;
    },

    // Get dashboard stats
    getDashboard: async () => {
        const response = await api.get('/assets/dashboard');
        return response.data;
    },

    // Get assignments
    getAssignments: async () => {
        const response = await api.get('/assets/assignments');
        return response.data;
    },

    // Get all asset history logs
    getAssetHistory: async (params = {}) => {
        const response = await api.get('/assets/history', { params });
        return response.data;
    },

    // Export assets as CSV/Excel
    exportAssets: async () => {
        const response = await api.get('/assets/export', { responseType: 'blob' });
        return response;
    },

    // ========================
    // ASSET CATEGORIES
    // ========================

    // Get all categories
    getCategories: async () => {
        const response = await api.get('/assets/categories');
        return response.data;
    },

    // Create category
    createCategory: async (data) => {
        const response = await api.post('/assets/categories', data);
        return response.data;
    },

    // Update category
    updateCategory: async (id, data) => {
        const response = await api.put(`/assets/categories/${id}`, data);
        return response.data;
    },

    // Delete category
    deleteCategory: async (id) => {
        const response = await api.delete(`/assets/categories/${id}`);
        return response.data;
    },
};
