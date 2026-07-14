import api from './axios';

export const ticketsAPI = {
    // Get all tickets (with filters)
    getTickets: async (params = {}) => {
        const response = await api.get('/tickets', { params });
        return response.data;
    },

    // Get single ticket
    getTicket: async (id) => {
        const response = await api.get(`/tickets/${id}`);
        return response.data;
    },

    // Create ticket
    createTicket: async (formData) => {
        const response = await api.post('/tickets', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // Assign ticket
    assignTicket: async (id, assigneeId) => {
        const response = await api.put(`/tickets/${id}/assign`, { assigneeId });
        return response.data;
    },

    // Reassign ticket
    reassignTicket: async (id, data) => {
        const response = await api.put(`/tickets/${id}/reassign`, data);
        return response.data;
    },

    // Update status
    updateStatus: async (id, status, comment = '') => {
        const response = await api.put(`/tickets/${id}/status`, { status, comment });
        return response.data;
    },

    // Update priority
    updatePriority: async (id, priority) => {
        const response = await api.put(`/tickets/${id}/priority`, { priority });
        return response.data;
    },

    // Reject ticket
    rejectTicket: async (id, reason) => {
        const response = await api.put(`/tickets/${id}/reject`, { reason });
        return response.data;
    },

    // Add admin reply
    addReply: async (id, reply) => {
        const response = await api.post(`/tickets/${id}/reply`, { reply });
        return response.data;
    },

    // Get ticket history
    getHistory: async (id) => {
        const response = await api.get(`/tickets/${id}/history`);
        return response.data;
    },

    // Download attachment
    downloadAttachment: async (ticketId, attachmentId) => {
        const response = await api.get(`/tickets/${ticketId}/attachments/${attachmentId}`, {
            responseType: 'blob',
        });
        return response.data;
    },
};
