import api from './axios';

export const departmentsAPI = {
    // Get all departments
    getDepartments: async () => {
        const response = await api.get('/departments');
        return response.data;
    },

    // Get single department
    getDepartment: async (id) => {
        const response = await api.get(`/departments/${id}`);
        return response.data;
    },

    // Create department
    createDepartment: async (data) => {
        const response = await api.post('/departments', data);
        return response.data;
    },

    // Update department
    updateDepartment: async (id, data) => {
        const response = await api.put(`/departments/${id}`, data);
        return response.data;
    },

    // Delete department
    deleteDepartment: async (id) => {
        const response = await api.delete(`/departments/${id}`);
        return response.data;
    },
};

export const categoriesAPI = {
    // Get all categories
    getCategories: async (departmentId = null) => {
        const params = departmentId ? { departmentId } : {};
        const response = await api.get('/categories', { params });
        return response.data;
    },

    // Create category
    createCategory: async (data) => {
        const response = await api.post('/categories', data);
        return response.data;
    },

    // Update category
    updateCategory: async (id, data) => {
        const response = await api.put(`/categories/${id}`, data);
        return response.data;
    },

    // Delete category
    deleteCategory: async (id) => {
        const response = await api.delete(`/categories/${id}`);
        return response.data;
    },
};


