import api from './api';

const contactService = {
  getContacts: async (page = 0, size = 10, search = '') => {
    const params = { page, size };
    if (search) params.search = search;
    const response = await api.get('/contacts', { params });
    return response.data;
  },

  getContactById: async (id) => {
    const response = await api.get(`/contacts/${id}`);
    return response.data;
  },

  createContact: async (data) => {
    const response = await api.post('/contacts', data);
    return response.data;
  },

  updateContact: async (id, data) => {
    const response = await api.put(`/contacts/${id}`, data);
    return response.data;
  },

  deleteContact: async (id) => {
    const response = await api.delete(`/contacts/${id}`);
    return response.data;
  },
};

export default contactService;
